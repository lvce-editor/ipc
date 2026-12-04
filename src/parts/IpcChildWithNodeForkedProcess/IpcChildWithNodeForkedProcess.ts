import type { NodeJsProcess } from '../NodeJsProcess/NodeJsProcess.ts'
import * as GetActualDataNode from '../GetActualDataNode/GetActualDataNode.ts'
import * as GetTransferrablesNode from '../GetTransferrablesNode/GetTransferrablesNode.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const listen = async () => {
  if (!process.send) {
    throw new IpcError('process.send must be defined')
  }
  return process
}

export const signal = (process: NodeJsProcess) => {
  process.send(ReadyMessage.readyMessage)
}

class IpcChildWithNodeForkedProcess extends Ipc<NodeJsProcess, [message: unknown, handle?: unknown]> {
  override getData(message: unknown, handle?: unknown) {
    return GetActualDataNode.getActualData(message, handle)
  }

  override onClose(callback: () => void) {
    this._rawIpc.on('close', callback)
  }

  override send(message: unknown) {
    this._rawIpc.send(message)
  }

  override onMessage(callback: (...args: [message: unknown, handle?: unknown]) => void) {
    this._rawIpc.on('message', callback)
  }

  override sendAndTransfer(message: unknown): void {
    const transfer = GetTransferrablesNode.getTransferrablesNode(message)
    this._rawIpc.send(message, transfer)
  }

  override dispose(): void {
    // ignore
  }
}

export const wrap = (process: NodeJsProcess) => {
  return new IpcChildWithNodeForkedProcess(process)
}
