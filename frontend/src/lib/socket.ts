import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getMonitoringSocket(): Socket {
  if (socket && socket.connected) return socket
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  socket = io(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/monitoring`, {
    transports: ['websocket'],
    auth: token ? { token } : undefined,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    timeout: 5000,
    autoConnect: true,
  })
  return socket
}