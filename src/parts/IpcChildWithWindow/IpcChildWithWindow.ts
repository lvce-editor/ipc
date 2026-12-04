import * as GetData from '../GetData/GetData.ts'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const listen = () => {
  return globalThis
}

export const signal = (global: Window) => {
  global.postMessage(ReadyMessage.readyMessage)
}

class IpcChildWithWindow extends Ipc<Window, [MessageEvent<unknown>]> {
  override getData(event: MessageEvent<unknown>) {
    return GetData.getData(event)
  }

  override send(message: unknown): void {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const transfer = GetTransferrables.getTransferrables(message)
    this._rawIpc.postMessage(message, location.origin, transfer)
  }

  override dispose(): void {
    // ignore
  }

  override onClose(callback: () => void) {
    // ignore
  }

  override onMessage(callback: (...args: [MessageEvent<unknown>]) => void) {
    const wrapped = (event: MessageEvent) => {
      const { ports } = event
      if (ports.length > 0) {
        return
      }
      callback(event)
      this._rawIpc.removeEventListener('message', wrapped)
    }
    // eslint-disable-next-line sonarjs/post-message -- the adapter consumes the current window's in-process message events
    this._rawIpc.addEventListener('message', wrapped)
  }
}

export const wrap = (window: Window) => {
  return new IpcChildWithWindow(window)
}
