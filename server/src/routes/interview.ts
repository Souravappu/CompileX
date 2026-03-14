import express from 'express';
import { authMiddleware, optionalAuth } from '../middleware/auth';
import {
  createSession,
  getActiveSession,
  updateSession,
  submitSolution,
  getSessionHistory,
  getSessionById,
  getQuestions,
} from '../controllers/interview';
import {
  filterQuestions,
  getFilterMetadata,
  createMockInterview,
  runTestCase,
  getPerformanceInsights,
  getSessionAnalytics,
  generateRecap,
  shareSession,
} from '../controllers/interviewEnhanced';

const router = express.Router();

// Get questions (public endpoint - for browsing questions)
router.get('/questions', getQuestions);

// Enhanced features - filtering (public for browsing)
router.get('/questions/filter', filterQuestions);
router.get('/questions/filters', getFilterMetadata);

// Most routes require authentication for interview practice
router.use(optionalAuth);

// Create a new interview session - requires auth
router.post('/sessions', authMiddleware, createSession);

// Create structured mock interview - requires auth
router.post('/sessions/mock-interview', authMiddleware, createMockInterview);

// Get active session for current user - requires auth
router.get('/sessions/active', authMiddleware, getActiveSession);

// Get session by ID - requires auth
router.get('/sessions/:sessionId', authMiddleware, getSessionById);

// Update session (code, time, etc.) - requires auth
router.patch('/sessions/:sessionId', authMiddleware, updateSession);

// Submit a solution - requires auth
router.post('/sessions/:sessionId/submit', authMiddleware, submitSolution);

// Enhanced features - test cases - requires auth
router.post('/sessions/:sessionId/test-case', authMiddleware, runTestCase);

// Enhanced features - performance insights
router.post('/sessions/:sessionId/insights', getPerformanceInsights);

// Enhanced features - recap
router.post('/sessions/:sessionId/recap', generateRecap);

// Enhanced features - sharing
router.post('/sessions/:sessionId/share', shareSession);

// Get session history (requires full auth)
router.get('/sessions', authMiddleware, getSessionHistory);

// Get session analytics (requires full auth)
router.get('/analytics', authMiddleware, getSessionAnalytics);

export default router;

