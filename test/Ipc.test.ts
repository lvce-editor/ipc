import { expect, jest, test } from '@jest/globals'
import { Ipc } from '../src/parts/Ipc/Ipc.ts'

test('name', () => {
  expect(Ipc.name).toBe('Ipc')
})

class TestIpc extends Ipc<MessagePort, [MessageEvent<unknown>]> {
  getData(event: MessageEvent<unknown>) {
    return event.data
  }

  send(message: unknown): void {
    this._rawIpc.postMessage(message)
  }

  sendAndTransfer(message: unknown, transfer: readonly Transferable[] = []): void {
    this._rawIpc.postMessage(message, [...transfer])
  }

  dispose(): void {
    this._rawIpc.close()
  }

  onClose(_callback: () => void) {
    // not implemented
  }

  onMessage(callback: (event: MessageEvent<unknown>) => void) {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the dispose test passes a stub raw ipc without addEventListener
    if (this._rawIpc && this._rawIpc.addEventListener) {
      this._rawIpc.addEventListener('message', callback)
    }
  }
}

test('addEventListener - message', async () => {
  const { port1, port2 } = new MessageChannel()
  const ipc = new TestIpc(port1)
  const { promise, resolve } = Promise.withResolvers<MessageEvent>()
  ipc.addEventListener('message', resolve)
  port2.postMessage(1)
  const message = await promise
  expect(message.data).toBe(1)
  port1.close()
  port2.close()
})

test('send message - send', async () => {
  const { port1, port2 } = new MessageChannel()
  const ipc = new TestIpc(port1)
  const { promise, resolve } = Promise.withResolvers<MessageEvent>()
  port2.addEventListener('message', resolve)
  ipc.send(1)
  const message = await promise
  expect(message.data).toBe(1)
  port1.close()
  port2.close()
})

test('sendAndTransfer message', async () => {
  const { port1, port2 } = new MessageChannel()
  const ipc = new TestIpc(port1)
  const { promise, resolve } = Promise.withResolvers<MessageEvent>()
  port2.addEventListener('message', resolve)
  const array = new Uint8Array([1])
  ipc.sendAndTransfer(array, [array.buffer])
  const message = await promise
  expect(message.data).toStrictEqual(new Uint8Array([1]))
  port1.close()
  port2.close()
})

test('dispose - close', () => {
  const close = jest.fn()
  const port = {
    close,
  } as unknown as MessagePort
  const ipc = new TestIpc(port)
  ipc.dispose()
  expect(close).toHaveBeenCalledTimes(1)
})
