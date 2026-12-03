import * as FirstWebSocketEventType from '../FirstWebSocketEventType/FirstWebSocketEventType.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as Json from '../Json/Json.ts'
import * as WaitForWebSocketToBeOpen from '../WaitForWebSocketToBeOpen/WaitForWebSocketToBeOpen.ts'

export const create = async ({ webSocket }: { webSocket: WebSocket }) => {
  const firstWebSocketEvent = await WaitForWebSocketToBeOpen.waitForWebSocketToBeOpen(webSocket)
  if (firstWebSocketEvent.type === FirstWebSocketEventType.Error) {
    throw new IpcError(`WebSocket connection error`)
  }
  if (firstWebSocketEvent.type === FirstWebSocketEventType.Close) {
    throw new IpcError('Websocket connection was immediately closed')
  }
  return webSocket
}

class IpcParentWithWebSocket extends Ipc<WebSocket, [MessageEvent<string>]> {
  override getData(event: MessageEvent<string>) {
    return Json.parse(event.data)
  }

  override send(message: unknown): void {
    this._rawIpc.send(Json.stringifyCompact(message))
  }

  override sendAndTransfer(message: unknown): void {
    throw new Error('sendAndTransfer not supported')
  }

  override dispose(): void {
    this._rawIpc.close()
  }

  override onClose(callback: () => void) {
    this._rawIpc.addEventListener('close', callback)
  }

  override onMessage(callback: (...args: [MessageEvent<string>]) => void) {
    this._rawIpc.addEventListener('message', callback)
  }
}

export const wrap = (webSocket: WebSocket) => {
  return new IpcParentWithWebSocket(webSocket)
}
