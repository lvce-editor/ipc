import type { Socket } from 'node:net'
import type { Request } from '../Request/Request.ts'

export const handleUpgrade = async (request: Request, socket: Socket) => {
  const module = await import('@lvce-editor/web-socket-server')
  return module.handleUpgrade(request, socket)
}
