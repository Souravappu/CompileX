import { v4 as uuidv4 } from 'uuid';
import CollaborationSession, { ICollaborationSession, ICollaborator, Permission } from '../models/CollaborationSession';
import mongoose from 'mongoose';

export interface TextOperation {
  type: 'insert' | 'delete' | 'retain';
  position: number;
  text?: string;
  length?: number;
}

export interface CursorPosition {
  line: number;
  column: number;
}

export interface SelectionRange {
  start: CursorPosition;
  end: CursorPosition;
}

/**
 * Simple Operational Transformation for text editing
 * Handles concurrent edits by transforming operations
 */
export class OperationalTransform {
  /**
   * Transform operation A against operation B
   * Returns transformed A' that can be applied after B
   */
  static transform(opA: TextOperation, opB: TextOperation): TextOperation {
    // If operations don't overlap, no transformation needed
    if (opA.position >= opB.position + (opB.length || 0)) {
      // A is after B, adjust position
      return {
        ...opA,
        position: opA.position - (opB.length || 0) + (opB.text?.length || 0),
      };
    }

    if (opA.position + (opA.length || 0) <= opB.position) {
      // A is before B, no change needed
      return opA;
    }

    // Operations overlap - need to transform
    if (opA.type === 'insert' && opB.type === 'insert') {
      // Both inserting at same position - order by timestamp (client ID)
      if (opA.position < opB.position) {
        return opA;
      } else {
        return {
          ...opA,
          position: opA.position + (opB.text?.length || 0),
        };
      }
    }

    if (opA.type === 'delete' && opB.type === 'delete') {
      // Both deleting - adjust positions
      if (opA.position < opB.position) {
        return {
          ...opA,
          position: opA.position,
          length: Math.min(opA.length || 0, opB.position - opA.position),
        };
      } else {
        return {
          ...opA,
          position: opA.position - (opB.length || 0),
        };
      }
    }

    if (opA.type === 'insert' && opB.type === 'delete') {
      // A inserts, B deletes
      if (opA.position <= opB.position) {
        return opA;
      } else {
        return {
          ...opA,
          position: opA.position - (opB.length || 0),
        };
      }
    }

    if (opA.type === 'delete' && opB.type === 'insert') {
      // A deletes, B inserts
      if (opA.position < opB.position) {
        return opA;
      } else {
        return {
          ...opA,
          position: opA.position + (opB.text?.length || 0),
        };
      }
    }

    return opA;
  }

  /**
   * Apply operation to text
   */
  static applyOperation(text: string, operation: TextOperation): string {
    if (operation.type === 'insert' && operation.text) {
      return (
        text.slice(0, operation.position) +
        operation.text +
        text.slice(operation.position)
      );
    }

    if (operation.type === 'delete' && operation.length) {
      return (
        text.slice(0, operation.position) +
        text.slice(operation.position + operation.length)
      );
    }

    return text;
  }
}

/**
 * Collaboration Service
 * Manages collaborative coding sessions
 */
export class CollaborationService {
  /**
   * Create a new collaboration session
   */
  static async createSession(
    ownerId: mongoose.Types.ObjectId,
    title: string,
    language: string = 'javascript',
    description?: string,
    isPublic: boolean = false
  ): Promise<ICollaborationSession> {
    const sessionId = uuidv4();
    const owner = await this.getUserInfo(ownerId);

    const session = new CollaborationSession({
      sessionId,
      title,
      description,
      ownerId,
      language,
      code: '',
      collaborators: [
        {
          userId: ownerId,
          username: owner.username,
          email: owner.email,
          permission: 'owner',
          joinedAt: new Date(),
          color: this.generateColor(),
        },
      ],
      isPublic,
      isRecording: false,
      lastActivity: new Date(),
    });

    await session.save();
    return session;
  }

  /**
   * Join a collaboration session
   */
  static async joinSession(
    sessionId: string,
    userId: mongoose.Types.ObjectId,
    permission: Permission = 'editor'
  ): Promise<ICollaborationSession | null> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return null;
    }

    // Check if user is already in session
    const existingCollaborator = session.collaborators.find(
      (c) => c.userId.toString() === userId.toString()
    );

    if (existingCollaborator) {
      // Update last activity
      session.lastActivity = new Date();
      await session.save();
      return session;
    }

    // Add new collaborator
    const user = await this.getUserInfo(userId);
    const newCollaborator: ICollaborator = {
      userId,
      username: user.username,
      email: user.email,
      permission,
      joinedAt: new Date(),
      color: this.generateColor(),
    };

    session.collaborators.push(newCollaborator);
    session.lastActivity = new Date();

    // Record join action if recording
    if (session.isRecording) {
      session.recordingData?.push({
        timestamp: new Date(),
        userId,
        action: 'join',
        data: { username: user.username },
      });
    }

    await session.save();
    return session;
  }

  /**
   * Leave a collaboration session
   */
  static async leaveSession(
    sessionId: string,
    userId: mongoose.Types.ObjectId
  ): Promise<boolean> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return false;
    }

    // Remove collaborator (except owner)
    session.collaborators = session.collaborators.filter((c) => {
      if (c.userId.toString() === userId.toString() && c.permission === 'owner') {
        return true; // Keep owner
      }
      return c.userId.toString() !== userId.toString();
    });

    // Record leave action if recording
    if (session.isRecording) {
      session.recordingData?.push({
        timestamp: new Date(),
        userId,
        action: 'leave',
        data: {},
      });
    }

    session.lastActivity = new Date();
    await session.save();
    return true;
  }

  /**
   * Update code in session
   */
  static async updateCode(
    sessionId: string,
    userId: mongoose.Types.ObjectId,
    code: string,
    operation?: TextOperation
  ): Promise<ICollaborationSession | null> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return null;
    }

    // Check permissions
    const collaborator = session.collaborators.find(
      (c) => c.userId.toString() === userId.toString()
    );

    if (!collaborator || collaborator.permission === 'viewer') {
      return null; // No permission to edit
    }

    session.code = code;
    session.lastActivity = new Date();

    // Record edit action if recording
    if (session.isRecording && operation) {
      session.recordingData?.push({
        timestamp: new Date(),
        userId,
        action: 'edit',
        data: operation,
      });
    }

    await session.save();
    return session;
  }

  /**
   * Update cursor position
   */
  static async updateCursor(
    sessionId: string,
    userId: mongoose.Types.ObjectId,
    cursorPosition: CursorPosition
  ): Promise<boolean> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return false;
    }

    const collaborator = session.collaborators.find(
      (c) => c.userId.toString() === userId.toString()
    );

    if (collaborator) {
      collaborator.cursorPosition = cursorPosition;
      session.lastActivity = new Date();

      // Record cursor action if recording
      if (session.isRecording) {
        session.recordingData?.push({
          timestamp: new Date(),
          userId,
          action: 'cursor',
          data: cursorPosition,
        });
      }

      await session.save();
      return true;
    }

    return false;
  }

  /**
   * Get session by ID
   */
  static async getSession(sessionId: string): Promise<ICollaborationSession | null> {
    return await CollaborationSession.findOne({ sessionId });
  }

  /**
   * Get user's sessions
   */
  static async getUserSessions(
    userId: mongoose.Types.ObjectId
  ): Promise<ICollaborationSession[]> {
    return await CollaborationSession.find({
      $or: [
        { ownerId: userId },
        { 'collaborators.userId': userId },
      ],
    })
      .sort({ lastActivity: -1 })
      .limit(50);
  }

  /**
   * Update collaborator permission
   */
  static async updatePermission(
    sessionId: string,
    ownerId: mongoose.Types.ObjectId,
    targetUserId: mongoose.Types.ObjectId,
    permission: Permission
  ): Promise<boolean> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return false;
    }

    // Only owner can update permissions
    if (session.ownerId.toString() !== ownerId.toString()) {
      return false;
    }

    const collaborator = session.collaborators.find(
      (c) => c.userId.toString() === targetUserId.toString()
    );

    if (collaborator) {
      collaborator.permission = permission;
      await session.save();
      return true;
    }

    return false;
  }

  /**
   * Toggle recording
   */
  static async toggleRecording(
    sessionId: string,
    userId: mongoose.Types.ObjectId
  ): Promise<boolean> {
    const session = await CollaborationSession.findOne({ sessionId });
    if (!session) {
      return false;
    }

    // Only owner can toggle recording
    if (session.ownerId.toString() !== userId.toString()) {
      return false;
    }

    session.isRecording = !session.isRecording;
    if (!session.isRecording) {
      // Clear recording data when stopping
      session.recordingData = [];
    }

    await session.save();
    return session.isRecording;
  }

  /**
   * Get user info (helper function)
   */
  private static async getUserInfo(userId: mongoose.Types.ObjectId): Promise<{
    username: string;
    email: string;
  }> {
    const User = mongoose.model('User');
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return {
      username: user.name || 'Unknown',
      email: user.email || '',
    };
  }

  /**
   * Generate a color for collaborator cursor
   */
  private static generateColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
      '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52BE80',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

