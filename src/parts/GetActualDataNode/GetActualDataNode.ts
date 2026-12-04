export const getActualData = (message: unknown, handle: unknown) => {
  if (handle) {
    const request = message as { readonly params: readonly unknown[] }
    return {
      ...request,
      params: [handle, ...request.params],
    }
  }
  return message
}
