import type { MessagePort } from 'node:worker_threads'
import { IpcError } from '../IpcError/IpcError.ts'
import * as IsMessagePort from '../IsMessagePort/IsMessagePort.ts'

export const listen = async ({ messagePort }: { messagePort: unknown }) => {
  if (!IsMessagePort.isMessagePort(messagePort)) {
    throw new IpcError(`port must be of type MessagePort`)
  }
  return messagePort
}

export const signal = (messagePort: MessagePort) => {
  messagePort.start()
}

export const wrap = (port: MessagePort) => {
  const wrap = {
    dispose() {
      wrap.port.close()
    },
    off(event: string, listener: (event: unknown) => void) {
      wrap.port.off(event, listener)
    },
    on(event: string, listener: (event: unknown) => void) {
      const wrappedListener = (message: unknown) => {
        const event = {
          data: message,
          target: wrap,
        }
        listener(event)
      }
      wrap.port.on(event, wrappedListener)
      return undefined
    },
    port,
    send(message: unknown) {
      wrap.port.postMessage(message)
    },
    start() {
      throw new Error('start method is deprecated')
    },
    wrappedListener: undefined,
  }
  return wrap
}
