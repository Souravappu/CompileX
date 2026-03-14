import express from 'express';
import { authMiddleware, optionalAuth } from '../middleware/auth';
import {
  getUserStats,
  getLeaderboardController,
  getDailyChallenge,
  completeDailyChallengeController,
  getAchievements,
  initializeAchievementsController,
} from '../controllers/gamification';

const router = express.Router();

// Get user stats (requires auth)
router.get('/stats', optionalAuth, getUserStats);

// Get leaderboard (public)
router.get('/leaderboard', getLeaderboardController);

// Get today's daily challenge (public)
router.get('/daily-challenge', optionalAuth, getDailyChallenge);

// Complete daily challenge (requires auth)
router.post('/daily-challenge/complete', optionalAuth, completeDailyChallengeController);

// Get all achievements (public, but shows unlock status if user provided)
router.get('/achievements', optionalAuth, getAchievements);

// Initialize achievements (admin only - for setup)
router.post('/achievements/initialize', initializeAchievementsController);

export default router;






