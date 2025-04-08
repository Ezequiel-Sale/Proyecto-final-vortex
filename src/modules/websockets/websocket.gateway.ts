import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

export interface User {
  userId: string;
  userName: string;
}
interface Message {
  user: User;
  timeSent: string;
  message: string;
}
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class WebsocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string>(); // userId -> socketId
  private logger = new Logger('ChatGateway');
  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.userSockets.set(userId, client.id);
      console.log(`Usuario ${userId} conectado con socket ${client.id}`);
  
      // ✅ Emitir estado 'online' al resto
      this.server.emit('user-status', { userId, status: 'online' });
    }
  }
  
  handleDisconnect(client: Socket) {
    const userId = [...this.userSockets.entries()].find(
      ([_, id]) => id === client.id,
    )?.[0];
    if (userId) {
      this.userSockets.delete(userId);
      console.log(`Usuario ${userId} desconectado`);
  
      // ✅ Emitir estado 'offline' al resto
      this.server.emit('user-status', { userId, status: 'offline' });
    }
  }

  @SubscribeMessage('message')
  handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; message: string },
  ) {
    const targetSocketId = this.userSockets.get(data.userId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('messageServer', data.message);
    }
  }

  sendMessageToUser(userId: string, message: string) {
    const targetSocketId = this.userSockets.get(userId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('messageServer', message);
    }
  }
  @SubscribeMessage('chat')
  async handleEvent(
    @MessageBody()
    payload: Message,
  ): Promise<Message> {
    this.logger.log('payload', payload);
    this.server.emit('chat', payload); // broadcast messages
    return payload;
  }

}
