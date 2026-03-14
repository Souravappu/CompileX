import express from 'express';
import {
  createSession,
  getSession,
  joinSession,
  leaveSession,
  getUserSessions,
  updatePermission,
  toggleRecording,
} from '../controllers/collaboration';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// All collaboration routes require authentication
router.post('/sessions', authMiddleware, createSession);
router.get('/sessions', authMiddleware, getUserSessions);
router.get('/sessions/:sessionId', authMiddleware, getSession);
router.post('/sessions/:sessionId/join', authMiddleware, joinSession);
router.post('/sessions/:sessionId/leave', authMiddleware, leaveSession);
router.put('/sessions/:sessionId/permission', authMiddleware, updatePermission);
router.post('/sessions/:sessionId/recording', authMiddleware, toggleRecording);

export default router;

