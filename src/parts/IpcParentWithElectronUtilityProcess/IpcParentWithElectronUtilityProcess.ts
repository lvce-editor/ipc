import type { UtilityProcess } from 'electron'
import * as Assert from '../Assert/Assert.ts'
import * as FirstNodeWorkerEventType from '../FirstNodeWorkerEventType/FirstNodeWorkerEventType.ts'
import * as FixElectronParameters from '../FixElectronParameters/FixElectronParameters.ts'
import * as GetFirstUtilityProcessEvent from '../GetFirstUtilityProcessEvent/GetFirstUtilityProcessEvent.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'

interface UtilityProcessOptions {
  readonly argv?: readonly string[]
  readonly env?: NodeJS.ProcessEnv
  readonly execArgv?: string[]
  readonly name: string
  readonly path: string
}

export const create = async ({ argv = [], env = process.env, execArgv = [], name, path }: UtilityProcessOptions) => {
  Assert.string(path)
  const actualArgv = ['--ipc-type=electron-utility-process', ...argv]
  const { utilityProcess } = await import('electron')
  const childProcess = utilityProcess.fork(path, actualArgv, {
    env,
    execArgv,
    serviceName: name,
    stdio: 'pipe',
  })
  const handleExit = () => {
    childProcess.stdout?.unpipe(process.stdout)
    childProcess.stderr?.unpipe(process.stderr)
  }
  childProcess.once('exit', handleExit)
  childProcess.stdout?.pipe(process.stdout)
  const { stderr, stdout, type } = await GetFirstUtilityProcessEvent.getFirstUtilityProcessEvent(childProcess)
  if (type === FirstNodeWorkerEventType.Exit) {
    throw new IpcError(`Utility process exited before ipc connection was established`, stdout, stderr)
  }
  childProcess.stderr?.pipe(process.stderr)
  return childProcess
}

class IpcParentWithElectronUtilityProcess extends Ipc<UtilityProcess, [unknown]> {
  override getData(data: unknown) {
    return data
  }

  override send(message: unknown): void {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const { newValue, transfer } = FixElectronParameters.fixElectronParameters(message)
    this._rawIpc.postMessage(newValue, transfer as unknown as Electron.MessagePortMain[])
  }

  override dispose(): void {
    this._rawIpc.kill()
  }

  override onClose(callback: () => void) {
    this._rawIpc.on('exit', callback)
  }

  override onMessage(callback: (...args: [unknown]) => void) {
    this._rawIpc.on('message', callback)
  }
}

export const wrap = (process: UtilityProcess) => {
  return new IpcParentWithElectronUtilityProcess(process)
}
