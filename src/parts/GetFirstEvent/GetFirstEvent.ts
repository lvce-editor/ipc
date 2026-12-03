import type { EventEmitter } from 'node:events'
import type { FirstEvent } from '../FirstEvent/FirstEvent.ts'

const addListener = (emitter: EventEmitter | EventTarget, type: string, callback: (event: unknown) => void) => {
  if ('addEventListener' in emitter) {
    emitter.addEventListener(type, callback)
  } else {
    emitter.on(type, callback)
  }
}

const removeListener = (emitter: EventEmitter | EventTarget, type: string, callback: (event: unknown) => void) => {
  if ('removeEventListener' in emitter) {
    emitter.removeEventListener(type, callback)
  } else {
    emitter.off(type, callback)
  }
}

export const getFirstEvent = <Type extends string | number>(
  eventEmitter: EventEmitter | EventTarget,
  eventMap: Readonly<Record<string, Type>>,
): Promise<FirstEvent<Type>> => {
  const { promise, resolve } = Promise.withResolvers<FirstEvent<Type>>()
  const listenerMap = Object.create(null)
  const cleanup = (value: FirstEvent<Type>) => {
    for (const event of Object.keys(eventMap)) {
      removeListener(eventEmitter, event, listenerMap[event])
    }
    resolve(value)
  }
  for (const [event, type] of Object.entries(eventMap)) {
    const listener = (event: unknown) => {
      cleanup({
        event,
        type,
      })
    }
    addListener(eventEmitter, event, listener)
    listenerMap[event] = listener
  }
  return promise
}
