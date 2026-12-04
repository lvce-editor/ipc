import * as GetHelpfulChildProcessError from '../GetHelpfulChildProcessError/GetHelpfulChildProcessError.ts'
import * as JoinLines from '../JoinLines/JoinLines.ts'
import * as SplitLines from '../SplitLines/SplitLines.ts'

export interface ChildProcessError {
  readonly code?: string
}

export class ChildProcessError extends Error {
  constructor(stderr: string) {
    const details = GetHelpfulChildProcessError.getHelpfulChildProcessError('', stderr)
    const { code, message } = details
    const stack = 'stack' in details ? details.stack : undefined
    super(message || 'child process error')
    this.name = 'ChildProcessError'
    if (code) {
      Object.assign(this, { code })
    }
    if (!stack) {
      return
    }
    const lines = SplitLines.splitLines(this.stack || '')
    const [firstLine, ...stackLines] = lines
    const newStackLines = [firstLine, ...stack, ...stackLines]
    this.stack = JoinLines.joinLines(newStackLines)
  }
}
