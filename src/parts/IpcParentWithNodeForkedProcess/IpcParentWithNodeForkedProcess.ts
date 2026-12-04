import type { ChildProcess, SendHandle, Serializable } from 'node:child_process'
import * as Assert from '../Assert/Assert.ts'
import { ChildProcessError } from '../ChildProcessError/ChildProcessError.ts'
import * as FirstNodeWorkerEventType from '../FirstNodeWorkerEventType/FirstNodeWorkerEventType.ts'
import * as FixNodeParameters from '../FixNodeChildProcessParameters/FixNodeChildProcessParameters.ts'
import * as GetFirstNodeChildProcessEvent from '../GetFirstNodeChildProcessEvent/GetFirstNodeChildProcessEvent.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as StopSocketRead from '../StopSocketRead/StopSocketRead.ts'
import { VError } from '../VError/VError.ts'

interface ForkOptions {
  readonly argv?: readonly string[]
  readonly env?: NodeJS.ProcessEnv
  readonly execArgv?: string[]
  readonly name?: string
  readonly path: string
  readonly stdio?: string
}

export const create = async ({ argv = [], env, execArgv = [], name = 'child process', path, stdio = 'inherit' }: ForkOptions) => {
  try {
    Assert.string(path)
    const actualArgv = ['--ipc-type=node-forked-process', ...argv]
    const { fork } = await import('node:child_process')
    const childProcess = fork(path, actualArgv, {
      env,
      execArgv,
      stdio: 'pipe',
    })
    const { event, stderr, type } = await GetFirstNodeChildProcessEvent.getFirstNodeChildProcessEvent(childProcess)
    if (type === FirstNodeWorkerEventType.Exit) {
      throw new ChildProcessError(stderr)
    }
    if (type === FirstNodeWorkerEventType.Error) {
      throw new IpcError(`child process had an error ${event}`)
    }
    if (stdio === 'inherit' && childProcess.stdout && childProcess.stderr) {
      childProcess.stdout.pipe(process.stdout)
      childProcess.stderr.pipe(process.stderr)
    }
    return childProcess
  } catch (error) {
    throw new VError(error, `Failed to launch ${name}`)
  }
}

class IpcParentWithNodeForkedProcess extends Ipc<ChildProcess, [unknown]> {
  readonly pid: number | undefined

  constructor(childProcess: ChildProcess) {
    super(childProcess)
    this.pid = childProcess.pid
  }

  override getData(message: unknown) {
    return message
  }

  override send(message: unknown): void {
    if (!this._rawIpc.connected) {
      throw new IpcError('IPC channel is closed')
    }
    this._rawIpc.send(message as Serializable)
  }

  override sendAndTransfer(message: unknown): void {
    if (!this._rawIpc.connected) {
      throw new IpcError('IPC channel is closed')
    }
    const { newValue, transfer } = FixNodeParameters.fixNodeChildProcessParameters(message)
    StopSocketRead.stopSocketRead(transfer)
    this._rawIpc.send(newValue as Serializable, transfer as SendHandle)
  }

  override dispose(): void {
    this._rawIpc.kill()
  }

  override onClose(callback: () => void) {
    const childProcess = this._rawIpc
    const handleClose = () => {
      childProcess.off('disconnect', handleClose)
      childProcess.off('close', handleClose)
      callback()
    }
    childProcess.once('disconnect', handleClose)
    childProcess.once('close', handleClose)
  }

  override onMessage(callback: (...args: [unknown]) => void) {
    this._rawIpc.on('message', callback)
  }
}

export const wrap = (childProcess: ChildProcess) => {
  return new IpcParentWithNodeForkedProcess(childProcess)
}
