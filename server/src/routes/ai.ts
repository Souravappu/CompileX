import express from 'express';
import { chatWithAI, analyzeCode, explainError } from '../controllers/ai';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// AI routes require authentication
router.post('/chat', authMiddleware, chatWithAI);
router.post('/analyze', authMiddleware, analyzeCode);
router.post('/explain-error', authMiddleware, explainError);

export default router;

