import type { WebSocket as NodeWebSocket } from 'ws'
export const isWebSocketOpen = async (webSocket: NodeWebSocket) => {
  const { WebSocket } = await import('ws')
  return webSocket.readyState === WebSocket.OPEN
}
