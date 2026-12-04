import type { IIpc } from '../IIpc/Iipc.ts'
import type { TypedEventTarget } from '../TypedEventTarget/TypedEventTarget.ts'
import * as AttachEvents from '../AttachEvents/AttachEvents.ts'

export abstract class Ipc<T, MessageArgs extends unknown[] = [unknown]>
  extends (EventTarget as TypedEventTarget<{
    message: MessageEvent
  }>)
  implements IIpc<MessageArgs>
{
  readonly _rawIpc: T

  constructor(rawIpc: T) {
    super()
    this._rawIpc = rawIpc
    AttachEvents.attachEvents(this)
  }

  abstract getData(...args: MessageArgs): unknown

  abstract onClose(callback: () => void): void

  abstract onMessage(callback: (...args: MessageArgs) => void): void

  abstract send(message: unknown): void

  abstract sendAndTransfer(message: unknown): void

  abstract dispose(): void | Promise<void>
}
