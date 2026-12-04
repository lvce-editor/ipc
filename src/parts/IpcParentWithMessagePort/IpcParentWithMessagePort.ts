import type { MessagePortMain } from 'electron'
import * as FirstNodeWorkerEventType from '../FirstNodeWorkerEventType/FirstNodeWorkerEventType.ts'
import * as GetData from '../GetData/GetData.ts'
import * as GetFirstEvent from '../GetFirstEvent/GetFirstEvent.ts'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as IsMessagePort from '../IsMessagePort/IsMessagePort.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const create = async ({ isMessagePortOpen, messagePort }: { messagePort: MessagePort; isMessagePortOpen: boolean }): Promise<MessagePort> => {
  if (!IsMessagePort.isMessagePort(messagePort)) {
    throw new IpcError('port must be of type MessagePort')
  }
  if (isMessagePortOpen) {
    return messagePort
  }
  const eventPromise = GetFirstEvent.getFirstEvent(messagePort, {
    message: FirstNodeWorkerEventType.Message,
  })
  messagePort.start()
  const { event, type } = await eventPromise
  if (type !== FirstNodeWorkerEventType.Message) {
    throw new IpcError('Failed to wait for ipc message')
  }
  if ((event as MessageEvent<unknown>).data !== ReadyMessage.readyMessage) {
    throw new IpcError('unexpected first message')
  }
  return messagePort
}

export const signal = (messagePort: MessagePortMain) => {
  messagePort.start()
}

class IpcParentWithMessagePort extends Ipc<MessagePort, [MessageEvent<unknown>]> {
  override getData = GetData.getData

  override send(message: unknown) {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const transfer = GetTransferrables.getTransferrables(message)
    this._rawIpc.postMessage(message, transfer)
  }

  override dispose(): void {
    this._rawIpc.close()
  }

  override onMessage(callback: (...args: [MessageEvent<unknown>]) => void) {
    this._rawIpc.addEventListener('message', callback)
  }

  override onClose(callback: () => void) {}
}

export const wrap = (messagePort: MessagePort) => {
  return new IpcParentWithMessagePort(messagePort)
}
