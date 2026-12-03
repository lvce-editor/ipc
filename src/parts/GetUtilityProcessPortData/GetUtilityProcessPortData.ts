export const getUtilityProcessPortData = (event: Electron.MessageEvent) => {
  const { data, ports } = event as { readonly data: { readonly params: readonly unknown[] }; readonly ports: readonly Electron.MessagePortMain[] }
  if (ports.length === 0) {
    return data
  }
  return {
    ...data,
    params: [...ports, ...data.params],
  }
}
