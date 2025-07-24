import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { config } from './index';
import { logger } from '../utils/logger';

let io: SocketIOServer;

// Initialize Socket.IO server
export function initializeSocketIO(server: HttpServer): SocketIOServer {
  io = new SocketIOServer(server, {
    cors: {
      origin: config.cors.origin,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Connection handling
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Authentication middleware (placeholder)
    socket.on('authenticate', (token) => {
      // Note: JWT token verification implementation pending
      logger.info(`Socket authentication attempt: ${socket.id}`);
    });

    // Join user-specific room
    socket.on('join-user-room', (userId) => {
      socket.join(`user:${userId}`);
      logger.info(`Socket ${socket.id} joined user room: ${userId}`);
    });

    // Join team-specific room
    socket.on('join-team-room', (teamId) => {
      socket.join(`team:${teamId}`);
      logger.info(`Socket ${socket.id} joined team room: ${teamId}`);
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id}, reason: ${reason}`);
    });

    // Error handling
    socket.on('error', (error) => {
      logger.error(`Socket error: ${socket.id}`, error);
    });
  });

  logger.info('Socket.IO server initialized');
  return io;
}

// Get Socket.IO instance
export function getSocketIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initializeSocketIO first.');
  }
  return io;
}

// Utility functions for real-time notifications
export class SocketService {
  // Send notification to specific user
  static emitToUser(userId: string, event: string, data: any): void {
    if (io) {
      io.to(`user:${userId}`).emit(event, data);
      logger.debug(`Emitted ${event} to user ${userId}`);
    }
  }

  // Send notification to specific team
  static emitToTeam(teamId: string, event: string, data: any): void {
    if (io) {
      io.to(`team:${teamId}`).emit(event, data);
      logger.debug(`Emitted ${event} to team ${teamId}`);
    }
  }

  // Broadcast to all connected clients
  static broadcast(event: string, data: any): void {
    if (io) {
      io.emit(event, data);
      logger.debug(`Broadcasted ${event} to all clients`);
    }
  }

  // Send notification to specific socket
  static emitToSocket(socketId: string, event: string, data: any): void {
    if (io) {
      io.to(socketId).emit(event, data);
      logger.debug(`Emitted ${event} to socket ${socketId}`);
    }
  }

  // Get connected clients count
  static getConnectedClientsCount(): Promise<number> {
    return new Promise((resolve, reject) => {
      try {
        if (io) {
          io.engine.clientsCount ? resolve(io.engine.clientsCount) : resolve(0);
        } else {
          resolve(0);
        }
      } catch (error) {
        logger.error('Error getting connected clients count:', error);
        reject(error);
      }
    });
  }

  // Get clients in room
  static async getClientsInRoom(room: string): Promise<string[]> {
    try {
      if (io) {
        const sockets = await io.in(room).fetchSockets();
        return sockets.map(socket => socket.id);
      }
      return [];
    } catch (error) {
      logger.error('Error getting clients in room:', error);
      return [];
    }
  }
}
