import { expect, test } from '@jest/globals'
import * as GetTransferrablesNode from '../src/parts/GetTransferrablesNode/GetTransferrablesNode.ts'

test('socket inside object', () => {
  class Socket {}
  const socket = new Socket()
  const message = {
    id: 1,
    jsonrpc: '2.0',
    method: 'HandleWebSocket.handleWebSocket',
    params: [socket],
  }
  expect(GetTransferrablesNode.getTransferrablesNode(message)).toBe(socket)
})

test('no transferrables', () => {
  const value: unknown[] = []
  expect(() => GetTransferrablesNode.getTransferrablesNode(value)).toThrow(new Error('no transferrables found'))
})
