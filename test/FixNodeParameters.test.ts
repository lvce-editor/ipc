import { expect, test } from '@jest/globals'
import * as FixNodeParameters from '../src/parts/FixNodeChildProcessParameters/FixNodeChildProcessParameters.ts'

// removeValues builds objects without a prototype
const createObject = (properties: Readonly<Record<string, unknown>>): Record<string, unknown> => Object.assign(Object.create(null), properties)

test('error - no transferrables found', () => {
  const value = {
    jsonrpc: '2.0',
    method: 'CreateMessagePort.createMessagePort',
    params: [],
  }
  expect(() => FixNodeParameters.fixNodeChildProcessParameters(value)).toThrow(new Error('no transferrables found'))
})

test('transfer messagePort', () => {
  const { port1 } = new MessageChannel()
  const value = {
    jsonrpc: '2.0',
    method: 'CreateMessagePort.createMessagePort',
    params: [port1],
  }
  const { newValue, transfer } = FixNodeParameters.fixNodeChildProcessParameters(value)
  expect(newValue).toStrictEqual(
    createObject({
      jsonrpc: '2.0',
      method: 'CreateMessagePort.createMessagePort',
      params: [],
    }),
  )
  expect(transfer).toBe(port1)
})
