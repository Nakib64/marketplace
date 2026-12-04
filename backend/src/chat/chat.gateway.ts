import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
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
import { PrismaService } from '../prisma/prisma.service.js';
import { ChatService } from './services/chat.service.js';

function getAllowedWsOrigins(): string[] {
  return [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.ADMIN_FRONTEND_URL || 'http://localhost:3001',
    process.env.ADDITIONAL_ORIGINS || '',
  ]
    .flatMap((entry) => entry.split(','))
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true);
      const allowed = getAllowedWsOrigins();
      const normalized = origin.replace(/\/$/, '');
      if (allowed.includes(normalized) || allowed.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`WebSocket origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly chatService: ChatService,
  ) {}

  private resolveVerificationSecret(token: string): string {
    const decoded: any = this.jwtService.decode(token);
    if (decoded?.userType === 'ADMIN') {
      return (
        this.configService.get<string>('JWT_ADMIN_ACCESS_SECRET') ||
        this.configService.get<string>('JWT_ACCESS_SECRET') ||
        this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev')
      );
    }
    return (
      this.configService.get<string>('JWT_ACCESS_SECRET') ||
      this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev')
    );
  }

  async handleConnection(client: Socket) {
    try {
      const authHeader =
        client.handshake.auth?.token || client.handshake.headers?.authorization;

      let token = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

      if (!token && client.handshake.headers?.cookie) {
        const rawCookies = client.handshake.headers.cookie;
        const parsedCookies = rawCookies
          .split(';')
          .map((c) => c.trim().split('='))
          .reduce((acc, [k, v]) => {
            if (k && v) acc[k] = decodeURIComponent(v);
            return acc;
          }, {} as Record<string, string>);

        token = parsedCookies['access_token'] || parsedCookies['admin_access_token'] || null;
      }

      if (!token) {
        this.logger.warn(`WS connection rejected: No auth token provided (${client.id})`);
        client.disconnect();
        return;
      }

      const secret = this.resolveVerificationSecret(token);
      const payload = await this.jwtService.verifyAsync(token, { secret });

      const userId = payload.sub || payload.id;
      if (!userId) {
        client.disconnect();
        return;
      }

      if (payload.userType === 'ADMIN') {
        const admin = await this.prisma.admin.findUnique({
          where: { id: userId },
          select: { id: true, isActive: true },
        });
        if (!admin || !admin.isActive) {
          client.disconnect();
          return;
        }
      } else {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, isBanned: true },
        });
        if (!user || user.isBanned) {
          client.disconnect();
          return;
        }
      }

      client.data.user = payload;
      client.data.userId = userId;
      client.data.verifiedRooms = new Set<string>();

      client.join(`user_${userId}`);
      this.logger.log(`WS Client connected: User ${userId} (${client.id})`);
    } catch (err) {
      this.logger.error(`WS Authentication failed: ${(err as Error).message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId) {
      this.logger.log(`WS Client disconnected: User ${userId} (${client.id})`);
    }
  }

  @SubscribeMessage('join_conversation')
  async handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const userId = client.data?.userId;
    if (!userId || !data?.conversationId) {
      return { error: 'Unauthorized or missing conversationId' };
    }

    try {
      await this.chatService.getConversation(userId, data.conversationId);
      const room = `conversation_${data.conversationId}`;
      client.join(room);
      if (!(client.data.verifiedRooms instanceof Set)) {
        client.data.verifiedRooms = new Set<string>();
      }
      client.data.verifiedRooms.add(data.conversationId);
      this.logger.log(`Socket [${client.id}] joined verified room: ${room}`);
      return { status: 'joined', conversationId: data.conversationId };
    } catch (err: any) {
      this.logger.warn(
        `Socket [${client.id}] denied joining conversation [${data.conversationId}]: ${err?.message}`,
      );
      return { error: err?.message || 'Forbidden' };
    }
  }

  @SubscribeMessage('leave_conversation')
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    if (data?.conversationId) {
      const room = `conversation_${data.conversationId}`;
      client.leave(room);
      if (client.data?.verifiedRooms instanceof Set) {
        client.data.verifiedRooms.delete(data.conversationId);
      }
      this.logger.log(`Socket [${client.id}] left room: ${room}`);
      return { status: 'left', conversationId: data.conversationId };
    }
  }

  @SubscribeMessage('send_message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; content: string },
  ) {
    const userId = client.data.userId;
    if (!userId || !data.conversationId || !data.content) {
      return { error: 'Invalid message payload' };
    }

    try {
      const result = await this.chatService.sendMessage(userId, data.conversationId, {
        content: data.content,
      });

      this.server
        .to(`conversation_${data.conversationId}`)
        .emit('new_message', result.message);

      this.server
        .to(`user_${result.recipientId}`)
        .emit('conversation_updated', {
          conversationId: data.conversationId,
          lastMessage: result.message,
        });

      return { status: 'sent', message: result.message };
    } catch (err: any) {
      return { error: err.message };
    }
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; isTyping: boolean },
  ) {
    const userId = client.data?.userId;
    if (!data?.conversationId || !userId) {
      return;
    }

    const isVerified =
      client.data?.verifiedRooms instanceof Set &&
      client.data.verifiedRooms.has(data.conversationId);

    if (!isVerified) {
      try {
        await this.chatService.getConversation(userId, data.conversationId);
        if (!(client.data.verifiedRooms instanceof Set)) {
          client.data.verifiedRooms = new Set<string>();
        }
        client.data.verifiedRooms.add(data.conversationId);
      } catch {
        return { error: 'Forbidden' };
      }
    }

    client
      .to(`conversation_${data.conversationId}`)
      .emit('user_typing', {
        conversationId: data.conversationId,
        userId,
        isTyping: data.isTyping,
      });
  }

  @SubscribeMessage('mark_as_read')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const userId = client.data.userId;
    if (userId && data.conversationId) {
      await this.chatService.markConversationAsRead(userId, data.conversationId);
      client
        .to(`conversation_${data.conversationId}`)
        .emit('messages_read', {
          conversationId: data.conversationId,
          readBy: userId,
          readAt: new Date(),
        });
    }
  }

  /**
   * Helper method for REST controllers to broadcast messages created via HTTP
   */
  broadcastNewMessage(conversationId: string, recipientId: string, message: any) {
    if (this.server) {
      this.logger.log(`Broadcasting new_message to conversation_${conversationId} and user_${recipientId}`);
      this.server.to(`conversation_${conversationId}`).emit('new_message', message);
      this.server.to(`user_${recipientId}`).emit('conversation_updated', {
        conversationId,
        lastMessage: message,
      });
    } else {
      this.logger.warn(`broadcastNewMessage: this.server is undefined! Cannot broadcast.`);
    }
  }
}
