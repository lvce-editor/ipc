import { expect, test } from '@jest/globals'
import * as FixElectronParameters from '../src/parts/FixElectronParameters/FixElectronParameters.ts'

// removeValues builds objects without a prototype
const createObject = (properties: Readonly<Record<string, unknown>>): Record<string, unknown> => Object.assign(Object.create(null), properties)

test('move messageport from params to transfer list', () => {
  const { port1 } = new MessageChannel()
  const value = {
    jsonrpc: '2.0',
    method: 'CreateMessagePort.createMessagePort',
    params: [1, port1],
  }
  const { newValue, transfer } = FixElectronParameters.fixElectronParameters(value)
  expect((newValue as { readonly params: readonly unknown[] }).params).toHaveLength(1)
  expect(newValue).toStrictEqual(
    createObject({
      jsonrpc: '2.0',
      method: 'CreateMessagePort.createMessagePort',
      params: [1],
    }),
  )
  expect(transfer).toStrictEqual([port1])
})

test('null', () => {
  const value = null
  const { newValue, transfer } = FixElectronParameters.fixElectronParameters(value)
  expect(newValue).toBeNull()
  expect(transfer).toStrictEqual([])
})
