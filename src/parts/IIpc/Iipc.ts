export interface IIpc<MessageArgs extends unknown[]> extends EventTarget {
  readonly getData: (...args: MessageArgs) => unknown
  readonly onClose: (callback: () => void) => void
  readonly onMessage: (callback: (...args: MessageArgs) => void) => void
}
