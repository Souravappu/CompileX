import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { CollaborationService } from '../services/collaborationService';
import mongoose from 'mongoose';

/**
 * Create a new collaboration session
 */
export const createSession = async (req: AuthRequest, res: Response) => {
  try {
    const { title, language, description, isPublic } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const session = await CollaborationService.createSession(
      userId,
      title,
      language || 'javascript',
      description,
      isPublic || false
    );

    res.status(201).json({
      sessionId: session.sessionId,
      title: session.title,
      language: session.language,
      code: session.code,
      collaborators: session.collaborators,
      isPublic: session.isPublic,
      createdAt: session.createdAt,
    });
  } catch (error: any) {
    console.error('Create session error:', error);
    res.status(500).json({ error: error.message || 'Failed to create session' });
  }
};

/**
 * Get a collaboration session
 */
export const getSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const session = await CollaborationService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Check if user has access
    const hasAccess =
      session.ownerId.toString() === userId.toString() ||
      session.collaborators.some((c) => c.userId.toString() === userId.toString()) ||
      session.isPublic;

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      sessionId: session.sessionId,
      title: session.title,
      description: session.description,
      language: session.language,
      code: session.code,
      collaborators: session.collaborators,
      isPublic: session.isPublic,
      isRecording: session.isRecording,
      ownerId: session.ownerId,
      createdAt: session.createdAt,
      lastActivity: session.lastActivity,
    });
  } catch (error: any) {
    console.error('Get session error:', error);
    res.status(500).json({ error: error.message || 'Failed to get session' });
  }
};

/**
 * Join a collaboration session
 */
export const joinSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { permission } = req.body;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const session = await CollaborationService.joinSession(
      sessionId,
      userId,
      permission || 'editor'
    );

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      sessionId: session.sessionId,
      title: session.title,
      language: session.language,
      code: session.code,
      collaborators: session.collaborators,
      isPublic: session.isPublic,
    });
  } catch (error: any) {
    console.error('Join session error:', error);
    res.status(500).json({ error: error.message || 'Failed to join session' });
  }
};

/**
 * Leave a collaboration session
 */
export const leaveSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const success = await CollaborationService.leaveSession(sessionId, userId);

    if (!success) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error('Leave session error:', error);
    res.status(500).json({ error: error.message || 'Failed to leave session' });
  }
};

/**
 * Get user's collaboration sessions
 */
export const getUserSessions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const sessions = await CollaborationService.getUserSessions(userId);

    res.json(
      sessions.map((session) => ({
        sessionId: session.sessionId,
        title: session.title,
        language: session.language,
        collaborators: session.collaborators.length,
        isPublic: session.isPublic,
        lastActivity: session.lastActivity,
        createdAt: session.createdAt,
      }))
    );
  } catch (error: any) {
    console.error('Get user sessions error:', error);
    res.status(500).json({ error: error.message || 'Failed to get sessions' });
  }
};

/**
 * Update collaborator permission
 */
export const updatePermission = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { userId: targetUserId, permission } = req.body;
    const ownerId = req.userId;

    if (!ownerId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!targetUserId || !permission) {
      return res.status(400).json({ error: 'userId and permission are required' });
    }

    const success = await CollaborationService.updatePermission(
      sessionId,
      ownerId,
      new mongoose.Types.ObjectId(targetUserId),
      permission
    );

    if (!success) {
      return res.status(403).json({ error: 'Failed to update permission' });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error('Update permission error:', error);
    res.status(500).json({ error: error.message || 'Failed to update permission' });
  }
};

/**
 * Toggle recording
 */
export const toggleRecording = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const isRecording = await CollaborationService.toggleRecording(sessionId, userId);

    res.json({ isRecording });
  } catch (error: any) {
    console.error('Toggle recording error:', error);
    res.status(500).json({ error: error.message || 'Failed to toggle recording' });
  }
};







