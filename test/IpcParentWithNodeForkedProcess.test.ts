import type { ChildProcess } from 'node:child_process'
import { jest, test, expect } from '@jest/globals'
import * as FirstNodeWorkerEventType from '../src/parts/FirstNodeWorkerEventType/FirstNodeWorkerEventType.ts'
import * as ReadyMessage from '../src/parts/ReadyMessage/ReadyMessage.ts'

jest.unstable_mockModule('../src/parts/GetFirstNodeChildProcessEvent/GetFirstNodeChildProcessEvent.ts', () => {
  return {
    getFirstNodeChildProcessEvent: jest.fn(),
  }
})

jest.unstable_mockModule('node:child_process', () => {
  return {
    fork: jest.fn(),
  }
})

const GetFirstNodeChildProcessEvent = await import('../src/parts/GetFirstNodeChildProcessEvent/GetFirstNodeChildProcessEvent.ts')
const IpcParentWithNodeForkedProcess = await import('../src/parts/IpcParentWithNodeForkedProcess/IpcParentWithNodeForkedProcess.ts')
const NodeChildProcess = await import('node:child_process')

test('create - error - child process exits with code 1', async () => {
  jest.mocked(NodeChildProcess.fork).mockImplementation(() => {
    return {} as ChildProcess
  })
  jest.mocked(GetFirstNodeChildProcessEvent.getFirstNodeChildProcessEvent).mockImplementation(async () => {
    return {
      event: 1,
      stderr: '',
      stdout: '',
      type: FirstNodeWorkerEventType.Exit,
    }
  })
  await expect(IpcParentWithNodeForkedProcess.create({ argv: [], env: {}, execArgv: [], path: '/test/childProcess.js' })).rejects.toThrow(
    new Error(`Failed to launch child process: ChildProcessError: child process error`),
  )
})

test('create', async () => {
  jest.mocked(NodeChildProcess.fork).mockImplementation(() => {
    return {} as ChildProcess
  })
  jest.mocked(GetFirstNodeChildProcessEvent.getFirstNodeChildProcessEvent).mockImplementation(async () => {
    return {
      event: ReadyMessage.readyMessage,
      stderr: '',
      stdout: '',
      type: FirstNodeWorkerEventType.Message,
    }
  })
  const childProcess = await IpcParentWithNodeForkedProcess.create({ argv: [], env: {}, execArgv: [], path: '/test/childProcess.js' })
  expect(childProcess).toBeDefined()
})
