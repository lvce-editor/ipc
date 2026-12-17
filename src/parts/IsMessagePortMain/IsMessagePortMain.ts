export const isMessagePortMain = (value: unknown) => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- value is untyped input and null-prototype objects have no constructor
  return value && value.constructor && value.constructor.name === 'MessagePortMain'
}
