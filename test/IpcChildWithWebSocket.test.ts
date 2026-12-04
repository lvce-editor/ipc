import type { Socket } from 'node:net'
import { expect, jest, test } from '@jest/globals'
import type { Request } from '../src/parts/Request/Request.ts'
import { IpcError } from '../src/parts/IpcError/IpcError.ts'

jest.unstable_mockModule('../src/parts/WebSocketServer/WebSocketServer.ts', () => {
  return {
    handleUpgrade: jest.fn(() => {
      return {
        pause: jest.fn(),
        readyState: 1,
      }
    }),
  }
})

const IpcChildWithWebSocket = await import('../src/parts/IpcChildWithWebSocket/IpcChildWithWebSocket.ts')
const WebSocketServer = await import('../src/parts/WebSocketServer/WebSocketServer.ts')

test('listen - missing request', async () => {
  const request = undefined
  const handle = {} as Socket
  await expect(
    IpcChildWithWebSocket.listen({
      handle,
      request,
    }),
  ).rejects.toThrow(new IpcError('request must be defined'))
})

test('listen - missing handle', async () => {
  const request = { headers: {}, httpVersionMajor: 1, httpVersionMinor: 1, method: 'GET', path: '/', query: '', url: '/' } satisfies Request
  const handle = undefined
  await expect(
    IpcChildWithWebSocket.listen({
      handle,
      request,
    }),
  ).rejects.toThrow(new IpcError('handle must be defined'))
})

test('listen', async () => {
  const request = { headers: {}, httpVersionMajor: 1, httpVersionMinor: 1, method: 'GET', path: '/', query: '', url: '/' } satisfies Request
  const handle = {} as Socket
  const webSocket = await IpcChildWithWebSocket.listen({
    handle,
    request,
  })
  expect(webSocket).toBeDefined()
  expect(WebSocketServer.handleUpgrade).toHaveBeenCalledTimes(1)
  expect(WebSocketServer.handleUpgrade).toHaveBeenCalledWith(request, handle)
})
