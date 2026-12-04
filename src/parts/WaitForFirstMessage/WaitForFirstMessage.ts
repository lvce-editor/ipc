export const waitForFirstMessage = async <Data = unknown>(port: EventTarget) => {
  const { promise, resolve } = Promise.withResolvers<Event>()
  port.addEventListener('message', resolve, { once: true })
  const event = await promise
  return (event as MessageEvent<Data>).data
}
