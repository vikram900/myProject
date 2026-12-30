import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // Allow all origins (update this to your Angular app's URL in production)
    methods: ['GET', 'POST'],
  },
})
export class NotificationGateway {
  @WebSocketServer()
  server: Server;

  // Handle connection
  handleConnection(@ConnectedSocket() client: Socket) {
    // Client connected
  }

  // Handle disconnection
  handleDisconnect(@ConnectedSocket() client: Socket) {
    // Client disconnected
  }

  // Listen for 'message' events from the client
  @SubscribeMessage('message')
  handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    // Broadcast the message to all connected clients
    this.server.emit('message', `Server received: ${data}`);
  }
}