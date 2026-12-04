export const serialize = (message: unknown): string => {
  return JSON.stringify(message)
}

export const deserialize = (message: { readonly toString: () => string }): unknown => {
  return JSON.parse(message.toString())
}
