import type { MessagePortMain } from 'electron'
import * as FixElectronParameters from '../FixElectronParameters/FixElectronParameters.ts'
import * as GetUtilityProcessPortData from '../GetUtilityProcessPortData/GetUtilityProcessPortData.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as ReadyMessage from '../ReadyMessage/ReadyMessage.ts'

export const listen = () => {
  // process.parentPort only exists inside an Electron utility process
  const parentPort = process.parentPort as Electron.ParentPort | undefined
  if (!parentPort) {
    throw new IpcError('parent port must be defined')
  }
  return parentPort
}

export const signal = (parentPort: MessagePortMain) => {
  parentPort.postMessage(ReadyMessage.readyMessage)
}

class IpcChildWithElectronUtilityProcess extends Ipc<MessagePortMain, [Electron.MessageEvent]> {
  override getData(event: Electron.MessageEvent) {
    return GetUtilityProcessPortData.getUtilityProcessPortData(event)
  }

  override send(message: unknown): void {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const { newValue, transfer } = FixElectronParameters.fixElectronParameters(message)
    this._rawIpc.postMessage(newValue, transfer as unknown as Electron.MessagePortMain[])
  }

  override dispose(): void {
    this._rawIpc.close()
  }

  override onClose(callback: () => void) {
    this._rawIpc.on('close', callback)
  }

  override onMessage(callback: (...args: [Electron.MessageEvent]) => void) {
    this._rawIpc.on('message', callback)
  }
}

export const wrap = (parentPort: MessagePortMain) => {
  return new IpcChildWithElectronUtilityProcess(parentPort)
}
