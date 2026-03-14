import express from 'express';
import { executeCode, getHistory, getStats, visualizeExecution } from '../controllers/execute';
import { optionalAuth, authMiddleware } from '../middleware/auth';

const router = express.Router();

// Code execution works with or without authentication
// If user is authenticated, execution is saved to their history
router.post('/', optionalAuth, executeCode);

// Code visualization endpoint - requires authentication
router.post('/visualize', authMiddleware, visualizeExecution);

// Authenticated routes for fetching user data
router.get('/history', optionalAuth, getHistory);
router.get('/stats', optionalAuth, getStats);

export default router;

