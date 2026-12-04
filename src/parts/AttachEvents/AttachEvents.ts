import type { IIpc } from '../IIpc/Iipc.ts'

export const attachEvents = <MessageArgs extends unknown[]>(that: IIpc<MessageArgs>): void => {
  const handleMessage = (...args: MessageArgs): void => {
    const data = that.getData(...args)
    that.dispatchEvent(
      new MessageEvent('message', {
        data,
      }),
    )
  }
  that.onMessage(handleMessage)
  const handleClose = (): void => {
    that.dispatchEvent(new Event('close'))
  }
  that.onClose(handleClose)
}
