import { Request, Response } from 'express';
import {
  getLeaderboard,
  getTodayChallenge,
  completeDailyChallenge,
  initializeAchievements,
  checkAndUnlockAchievements,
  calculateLevel,
  getXPToNextLevel,
} from '../services/gamificationService';
import User from '../models/User';
import Achievement from '../models/Achievement';
import mongoose from 'mongoose';

// Get user's gamification stats
export const getUserStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id || req.body.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const user = await User.findById(userId).select(
      'name xp level achievements currentStreak longestStreak totalProblemsSolved problemsSolvedByDifficulty'
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const xpToNextLevel = getXPToNextLevel(user.xp, user.level);
    const achievements = await Achievement.find({
      id: { $in: user.achievements },
    });

    res.json({
      xp: user.xp,
      level: user.level,
      xpToNextLevel,
      achievements: achievements.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        category: a.category,
      })),
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      totalProblemsSolved: user.totalProblemsSolved,
      problemsSolvedByDifficulty: user.problemsSolvedByDifficulty,
    });
  } catch (error: any) {
    console.error('Error getting user stats:', error);
    res.status(500).json({ error: error.message || 'Failed to get user stats' });
  }
};

// Get leaderboard
export const getLeaderboardController = async (req: Request, res: Response) => {
  try {
    const period = (req.query.period as 'daily' | 'weekly' | 'monthly' | 'all-time') || 'all-time';
    const limit = parseInt(req.query.limit as string) || 100;

    const leaderboard = await getLeaderboard(period, limit);

    res.json({
      period,
      entries: leaderboard,
    });
  } catch (error: any) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({ error: error.message || 'Failed to get leaderboard' });
  }
};

// Get today's daily challenge
export const getDailyChallenge = async (req: Request, res: Response) => {
  try {
    const challenge = await getTodayChallenge();
    const question = require('../data/interviewQuestions').QUESTIONS.find(
      (q: any) => q.id === challenge.questionId
    );

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const userId = req.user?.id || req.body.userId;
    let userCompleted = false;
    if (userId) {
      userCompleted = challenge.completions.some(
        (id: mongoose.Types.ObjectId) => id.toString() === userId.toString()
      );
    }

    res.json({
      challenge: {
        date: challenge.date,
        questionId: challenge.questionId,
        question: {
          id: question.id,
          title: question.title,
          description: question.description,
          difficulty: question.difficulty,
          examples: question.examples,
          constraints: question.constraints,
          starterCode: question.starterCode,
          hints: question.hints,
        },
        xpReward: challenge.xpReward,
        participants: challenge.participants.length,
        completions: challenge.completions.length,
        userCompleted,
      },
    });
  } catch (error: any) {
    console.error('Error getting daily challenge:', error);
    res.status(500).json({ error: error.message || 'Failed to get daily challenge' });
  }
};

// Complete daily challenge
export const completeDailyChallengeController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id || req.body.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const result = await completeDailyChallenge(new mongoose.Types.ObjectId(userId));

    res.json({
      success: true,
      xpGained: result.xpGained,
      alreadyCompleted: result.alreadyCompleted,
      message: result.alreadyCompleted
        ? 'You have already completed today\'s challenge'
        : 'Daily challenge completed!',
    });
  } catch (error: any) {
    console.error('Error completing daily challenge:', error);
    res.status(500).json({ error: error.message || 'Failed to complete daily challenge' });
  }
};

// Get all available achievements
export const getAchievements = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id || req.query.userId;
    const achievements = await Achievement.find().sort({ category: 1, xpReward: 1 });

    let userAchievements: string[] = [];
    if (userId) {
      const user = await User.findById(userId).select('achievements');
      if (user) {
        userAchievements = user.achievements;
      }
    }

    res.json({
      achievements: achievements.map((a) => ({
        id: a.id,
        name: a.name,
        description: a.description,
        icon: a.icon,
        category: a.category,
        xpReward: a.xpReward,
        requirement: a.requirement,
        unlocked: userAchievements.includes(a.id),
      })),
    });
  } catch (error: any) {
    console.error('Error getting achievements:', error);
    res.status(500).json({ error: error.message || 'Failed to get achievements' });
  }
};

// Initialize achievements (admin only)
export const initializeAchievementsController = async (req: Request, res: Response) => {
  try {
    await initializeAchievements();
    res.json({ success: true, message: 'Achievements initialized' });
  } catch (error: any) {
    console.error('Error initializing achievements:', error);
    res.status(500).json({ error: error.message || 'Failed to initialize achievements' });
  }
};






