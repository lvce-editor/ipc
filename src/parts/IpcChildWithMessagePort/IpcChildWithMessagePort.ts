import * as GetData from '../GetData/GetData.ts'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const listen = ({ port }: { port: MessagePort }) => {
  return port
}

export const signal = (port: MessagePort) => {
  port.postMessage(ReadyMessage.readyMessage)
}

class IpcChildWithMessagePort extends Ipc<MessagePort, [MessageEvent<unknown>]> {
  override getData(event: MessageEvent<unknown>) {
    return GetData.getData(event)
  }

  override send(message: unknown): void {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const transfer = GetTransferrables.getTransferrables(message)
    this._rawIpc.postMessage(message, transfer)
  }

  override dispose(): void {
    // ignore
  }

  override onClose(callback: () => void) {
    // ignore
  }

  override onMessage(callback: (...args: [MessageEvent<unknown>]) => void) {
    this._rawIpc.addEventListener('message', callback)
    this._rawIpc.start()
  }
}

export const wrap = (port: MessagePort) => {
  return new IpcChildWithMessagePort(port)
}
