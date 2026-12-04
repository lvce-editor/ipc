import type { Socket } from 'node:net'
import type { RawData, WebSocket as NodeWebSocket } from 'ws'
import type { Request } from '../Request/Request.ts'
import * as GetFirstWebSocketEvent from '../GetFirstWebSocketEvent/GetFirstWebSocketEvent.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as IsWebSocketOpen from '../IsWebSocketOpen/IsWebSocketOpen.ts'
import * as WebSocketSerialization from '../WebSocketSerialization/WebSocketSerialization.ts'
import * as WebSocketServer from '../WebSocketServer/WebSocketServer.ts'

export const listen = async ({ handle, request }: { request?: Request; handle?: Socket }) => {
  if (!request) {
    throw new IpcError('request must be defined')
  }
  if (!handle) {
    throw new IpcError('handle must be defined')
  }
  const webSocket = await WebSocketServer.handleUpgrade(request, handle)
  webSocket.pause()
  if (!(await IsWebSocketOpen.isWebSocketOpen(webSocket))) {
    await GetFirstWebSocketEvent.getFirstWebSocketEvent(webSocket)
  }
  return webSocket
}

export const signal = (webSocket: NodeWebSocket) => {
  webSocket.resume()
}

export const wrap = (webSocket: NodeWebSocket) => {
  const wrap = {
    dispose() {
      wrap.webSocket.close()
    },
    off(event: string, listener: (...args: readonly unknown[]) => void) {
      wrap.webSocket.off(event, listener)
    },
    on(event: string, listener: (...args: readonly unknown[]) => void) {
      switch (event) {
        case 'close':
          webSocket.on('close', listener)
          break
        case 'message':
          const wrappedListener = (message: RawData) => {
            const data = WebSocketSerialization.deserialize(message)
            const event = {
              data,
              target: wrap,
            }
            listener(event)
          }
          webSocket.on('message', wrappedListener)
          break
        default:
          throw new Error('unknown event listener type')
      }
    },
    send(message: unknown) {
      const stringifiedMessage = WebSocketSerialization.serialize(message)
      wrap.webSocket.send(stringifiedMessage)
    },
    start() {
      throw new Error('start method is deprecated')
    },
    webSocket,
    wrappedListener: undefined,
  }
  return wrap
}
