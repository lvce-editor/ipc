import type { MessagePortMain } from 'electron'
import * as FixElectronParameters from '../FixElectronParameters/FixElectronParameters.ts'
import * as GetActualDataElectron from '../GetActualDataElectron/GetActualDataElectron.ts'
import { Ipc } from '../Ipc/Ipc.ts'
import { IpcError } from '../IpcError/IpcError.ts'
import * as IsMessagePortMain from '../IsMessagePortMain/IsMessagePortMain.ts'

export const create = ({ messagePort }: { messagePort: unknown }) => {
  if (!IsMessagePortMain.isMessagePortMain(messagePort)) {
    throw new IpcError('port must be of type MessagePortMain')
  }
  return messagePort
}

export const signal = (messagePort: MessagePortMain) => {
  messagePort.start()
}

class IpcParentWithElectronMessagePort extends Ipc<MessagePortMain, [Electron.MessageEvent]> {
  override getData = GetActualDataElectron.getActualDataElectron

  override send(message: unknown) {
    this._rawIpc.postMessage(message)
  }

  override sendAndTransfer(message: unknown): void {
    const { newValue, transfer } = FixElectronParameters.fixElectronParameters(message)
    this._rawIpc.postMessage(newValue, transfer as unknown as Electron.MessagePortMain[])
  }

  override dispose(): void {
    this._rawIpc.close()
  }

  override onMessage(callback: (...args: [Electron.MessageEvent]) => void) {
    this._rawIpc.on('message', callback)
  }

  override onClose(callback: () => void) {
    this._rawIpc.on('close', callback)
  }
}

export const wrap = (messagePort: MessagePortMain) => {
  return new IpcParentWithElectronMessagePort(messagePort)
}
