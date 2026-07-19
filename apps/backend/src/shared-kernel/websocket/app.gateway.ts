import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'events',
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    const tenantId = client.handshake.query['tenantId'] as string;
    const userId = client.handshake.query['userId'] as string;
    if (tenantId && userId) {
      client.join(`tenant:${tenantId}`);
      client.join(`user:${userId}`);
      console.log(
        `[WS Connected] Client ${client.id} joined rooms: tenant:${tenantId}, user:${userId}`,
      );
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`[WS Disconnected] Client ${client.id}`);
  }

  sendToTenant(tenantId: string, event: string, payload: any) {
    this.server.to(`tenant:${tenantId}`).emit(event, payload);
  }

  sendToUser(userId: string, event: string, payload: any) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    client.emit('pong', { received: data, timestamp: new Date().toISOString() });
  }
}
