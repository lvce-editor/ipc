export interface FirstChildProcessEvent {
  readonly event: unknown
  readonly stderr: string
  readonly stdout: string
  readonly type: number
}
