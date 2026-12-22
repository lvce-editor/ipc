import { expect, test } from '@jest/globals'
import { EventEmitter } from 'node:events'
import * as GetFirstEvent from '../src/parts/GetFirstEvent/GetFirstEvent.ts'

test('getFirstEvent', async () => {
  const emitter = new EventEmitter()
  const promise = GetFirstEvent.getFirstEvent(emitter, {
    a: 1,
  })
  emitter.emit('a', 1)
  expect(await promise).toStrictEqual({
    event: 1,
    type: 1,
  })
})
