import * as GetHelpfulChildProcessError from '../GetHelpfulChildProcessError/GetHelpfulChildProcessError.ts'
import { VError } from '../VError/VError.ts'

export interface IpcError {
  readonly stdout: string
  readonly stderr: string
}

export class IpcError extends VError {
  constructor(betterMessage: string, stdout = '', stderr = '') {
    if (stdout || stderr) {
      const details = GetHelpfulChildProcessError.getHelpfulChildProcessError(stdout, stderr)
      const { code, message } = details
      const stack = 'stack' in details ? details.stack : undefined
      const cause = Object.assign(new Error(message), { code })
      if (stack) {
        Object.defineProperty(cause, 'stack', {
          configurable: true,
          enumerable: false,
          value: stack,
          writable: true,
        })
      }
      super(cause, betterMessage)
    } else {
      super(betterMessage)
    }
    this.name = 'IpcError'
    Object.assign(this, { stderr, stdout })
  }
}
