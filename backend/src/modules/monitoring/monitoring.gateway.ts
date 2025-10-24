import { WebSocketGateway, WebSocketServer, OnGatewayConnection } from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { JwtService } from '@nestjs/jwt'

@WebSocketGateway({ namespace: '/monitoring', cors: { origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'], credentials: true } })
export class MonitoringGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server

  constructor(private readonly jwtService: JwtService) {}

  handleConnection(client: Socket) {
    try {
      const headerAuth = (client.handshake.headers?.authorization as string | undefined) || ''
      const bearer = headerAuth.startsWith('Bearer ') ? headerAuth.substring(7) : null
      const token = client.handshake.auth?.token || bearer
      if (!token) {
        client.disconnect(true)
        return
      }
      const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET ?? 'dev-secret' }) as any
      // Solo admin puede acceder al canal de monitoring
      if (!payload || payload.rol !== 'ADMIN') {
        client.disconnect(true)
        return
      }
      // Adjuntamos el usuario al cliente para futuras validaciones si fueran necesarias
      client.data.user = payload
      // console.log('Cliente ADMIN conectado al namespace /monitoring')
    } catch (err) {
      client.disconnect(true)
    }
  }

  broadcastEvent(event: string, payload: unknown) {
    this.server.emit(event, payload)
  }
}