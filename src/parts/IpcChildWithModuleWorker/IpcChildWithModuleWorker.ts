import * as GetData from '../GetData/GetData.ts'
import * as GetTransferrables from '../GetTransferrables/GetTransferrables.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const listen = () => {
  if (typeof WorkerGlobalScope === 'undefined') {
    throw new TypeError('module is not in web worker scope')
  }
  return globalThis as unknown as DedicatedWorkerGlobalScope
}

export const signal = (global: DedicatedWorkerGlobalScope) => {
  global.postMessage(ReadyMessage.readyMessage)
}

class IpcChildWithModuleWorker extends Ipc<DedicatedWorkerGlobalScope, [MessageEvent<unknown>]> {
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
    // ignore
  }

  override onClose(callback: () => void) {
    // ignore
  }

  override onMessage(callback: (...args: [MessageEvent<unknown>]) => void) {
    this._rawIpc.addEventListener('message', callback)
  }
}

export const wrap = (global: DedicatedWorkerGlobalScope) => {
  return new IpcChildWithModuleWorker(global)
}
