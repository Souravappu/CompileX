import { Server, Socket } from 'socket.io';
import { CollaborationService, TextOperation, CursorPosition } from './collaborationService';
import mongoose from 'mongoose';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  sessionId?: string;
}

/**
 * Socket.io service for real-time collaboration
 */
export class SocketService {
  private io: Server;
  private activeSessions: Map<string, Set<string>> = new Map(); // sessionId -> Set of socketIds

  constructor(io: Server) {
    this.io = io;
    this.setupHandlers();
  }

  private setupHandlers() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      console.log('Client connected:', socket.id);

      // Authenticate socket (you can add JWT verification here)
      socket.on('authenticate', async (data: { userId: string; token?: string }) => {
        socket.userId = data.userId;
        // TODO: Verify JWT token if provided
      });

      // Join a collaboration session
      socket.on('collaboration:join', async (data: { sessionId: string; userId: string }) => {
        try {
          socket.userId = data.userId;
          socket.sessionId = data.sessionId;

          // Join socket room
          socket.join(data.sessionId);

          // Track active session
          if (!this.activeSessions.has(data.sessionId)) {
            this.activeSessions.set(data.sessionId, new Set());
          }
          this.activeSessions.get(data.sessionId)?.add(socket.id);

          // Join session in database
          const session = await CollaborationService.joinSession(
            data.sessionId,
            new mongoose.Types.ObjectId(data.userId)
          );

          if (session) {
            // Notify others in the session
            socket.to(data.sessionId).emit('collaboration:user-joined', {
              userId: data.userId,
              collaborators: session.collaborators,
            });

            // Send current session state to the new user
            socket.emit('collaboration:session-state', {
              code: session.code,
              language: session.language,
              collaborators: session.collaborators,
            });
          }
        } catch (error) {
          console.error('Join session error:', error);
          socket.emit('collaboration:error', { message: 'Failed to join session' });
        }
      });

      // Handle code changes
      socket.on('collaboration:code-change', async (data: {
        sessionId: string;
        userId: string;
        code: string;
        operation?: TextOperation;
      }) => {
        try {
          if (!socket.userId || socket.userId !== data.userId) {
            return;
          }

          // Update code in database
          const session = await CollaborationService.updateCode(
            data.sessionId,
            new mongoose.Types.ObjectId(data.userId),
            data.code,
            data.operation
          );

          if (session) {
            // Broadcast to other users in the session (excluding sender)
            socket.to(data.sessionId).emit('collaboration:code-updated', {
              code: data.code,
              operation: data.operation,
              userId: data.userId,
            });
          }
        } catch (error) {
          console.error('Code change error:', error);
          socket.emit('collaboration:error', { message: 'Failed to update code' });
        }
      });

      // Handle cursor position updates
      socket.on('collaboration:cursor-update', async (data: {
        sessionId: string;
        userId: string;
        cursor: CursorPosition;
      }) => {
        try {
          if (!socket.userId || socket.userId !== data.userId) {
            return;
          }

          // Update cursor in database
          await CollaborationService.updateCursor(
            data.sessionId,
            new mongoose.Types.ObjectId(data.userId),
            data.cursor
          );

          // Broadcast to other users
          socket.to(data.sessionId).emit('collaboration:cursor-updated', {
            userId: data.userId,
            cursor: data.cursor,
          });
        } catch (error) {
          console.error('Cursor update error:', error);
        }
      });

      // Handle selection updates
      socket.on('collaboration:selection-update', (data: {
        sessionId: string;
        userId: string;
        selection: {
          start: CursorPosition;
          end: CursorPosition;
        };
      }) => {
        // Broadcast selection to other users
        socket.to(data.sessionId).emit('collaboration:selection-updated', {
          userId: data.userId,
          selection: data.selection,
        });
      });

      // Handle typing indicator
      socket.on('collaboration:typing', (data: {
        sessionId: string;
        userId: string;
        isTyping: boolean;
      }) => {
        socket.to(data.sessionId).emit('collaboration:typing', {
          userId: data.userId,
          isTyping: data.isTyping,
        });
      });

      // Handle disconnect
      socket.on('disconnect', async () => {
        try {
          if (socket.sessionId && socket.userId) {
            // Leave session in database
            await CollaborationService.leaveSession(
              socket.sessionId,
              new mongoose.Types.ObjectId(socket.userId)
            );

            // Remove from active sessions
            const sessionSockets = this.activeSessions.get(socket.sessionId);
            if (sessionSockets) {
              sessionSockets.delete(socket.id);
              if (sessionSockets.size === 0) {
                this.activeSessions.delete(socket.sessionId);
              }
            }

            // Notify others
            socket.to(socket.sessionId).emit('collaboration:user-left', {
              userId: socket.userId,
            });
          }
        } catch (error) {
          console.error('Disconnect error:', error);
        }

        console.log('Client disconnected:', socket.id);
      });
    });
  }

  /**
   * Get active users in a session
   */
  getActiveUsers(sessionId: string): number {
    return this.activeSessions.get(sessionId)?.size || 0;
  }
}







