import type { IpcMainEvent, WebContents } from 'electron'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'

const preloadChannelType = 'port'

export const listen = ({ webContents }: { webContents: WebContents }) => {
  return webContents
}

const getData = (event: IpcMainEvent, message: unknown) => {
  if (!message || typeof message !== 'object' || !('method' in message)) {
    return message
  }
  const { ports, sender } = event
  const data = {
    ...message,
    params: [...('params' in message && Array.isArray(message.params) ? message.params : []), ...ports, sender.id],
  }
  return data
}

class IpcChildWithRendererProcess2 extends Ipc<WebContents, [event: IpcMainEvent, message: unknown]> {
  override getData(event: IpcMainEvent, message: unknown) {
    return getData(event, message)
  }

  override send(message: unknown) {
    this._rawIpc.postMessage(preloadChannelType, message)
  }

  override sendAndTransfer(message: unknown): void {
    const transfer = GetTransferrables.getTransferrables(message)
    this._rawIpc.postMessage(preloadChannelType, message, transfer as unknown as Electron.MessagePortMain[])
  }

  override dispose(): void {
    // ignore
  }

  override onMessage(callback: (...args: [event: IpcMainEvent, message: unknown]) => void) {
    this._rawIpc.ipc.on(preloadChannelType, callback)
  }

  override onClose(callback: () => void) {
    this._rawIpc.on('destroyed', callback)
  }
}

export const wrap = (webContents: WebContents) => {
  return new IpcChildWithRendererProcess2(webContents)
}
