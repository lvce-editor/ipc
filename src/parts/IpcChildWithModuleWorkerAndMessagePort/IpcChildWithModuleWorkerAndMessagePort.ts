import * as GetData from '../GetData/GetData.ts'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import * as IpcChildWithModuleWorker from '../IpcChildWithModuleWorker/IpcChildWithModuleWorker.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as WaitForFirstMessage from '../WaitForFirstMessage/WaitForFirstMessage.ts'

export const listen = async () => {
  const parentIpcRaw = IpcChildWithModuleWorker.listen()
  IpcChildWithModuleWorker.signal(parentIpcRaw)
  const parentIpc = IpcChildWithModuleWorker.wrap(parentIpcRaw)
  const firstMessage = await WaitForFirstMessage.waitForFirstMessage<{
    readonly id: number
    readonly method: string
    readonly params: readonly [unknown, MessagePort]
  }>(parentIpc)
  if (firstMessage.method !== 'initialize') {
    throw new IpcError('unexpected first message')
  }
  const type = firstMessage.params[0]
  if (type === 'message-port') {
    parentIpc.send({
      id: firstMessage.id,
      jsonrpc: '2.0',
      result: null,
    })
    parentIpc.dispose()
    const port = firstMessage.params[1]
    return port
  }
  return globalThis
}

class IpcChildWithModuleWorkerAndMessagePort extends Ipc<MessagePort, [MessageEvent<unknown>]> {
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
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the port is transferred in from outside and may be a MessagePort implementation without close()
    if (this._rawIpc.close) {
      this._rawIpc.close()
    }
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
  return new IpcChildWithModuleWorkerAndMessagePort(port)
}
