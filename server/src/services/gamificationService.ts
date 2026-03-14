import User from '../models/User';
import Achievement from '../models/Achievement';
import DailyChallenge from '../models/DailyChallenge';
import LeaderboardEntry from '../models/Leaderboard';
import { QUESTIONS } from '../data/interviewQuestions';
import mongoose from 'mongoose';

// XP calculation constants
const XP_PER_PROBLEM = {
  easy: 10,
  medium: 25,
  hard: 50,
};

const XP_PER_STREAK_DAY = 5;
const XP_FOR_FIRST_SOLVE = 20;
const XP_FOR_PERFECT_SOLVE = 15;

// Level calculation: XP required = 100 * level^1.5
export function calculateLevel(xp: number): number {
  let level = 1;
  while (calculateXPForLevel(level + 1) <= xp) {
    level++;
  }
  return level;
}

export function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export function getXPToNextLevel(currentXP: number, currentLevel: number): number {
  const xpForNextLevel = calculateXPForLevel(currentLevel + 1);
  return Math.max(0, xpForNextLevel - currentXP);
}

// Award XP for solving a problem
export async function awardXPForProblem(
  userId: mongoose.Types.ObjectId,
  difficulty: 'easy' | 'medium' | 'hard',
  isFirstSolve: boolean = false,
  isPerfect: boolean = false
): Promise<{ xpGained: number; newLevel: number; leveledUp: boolean }> {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  let xpGained = XP_PER_PROBLEM[difficulty];
  if (isFirstSolve) xpGained += XP_FOR_FIRST_SOLVE;
  if (isPerfect) xpGained += XP_FOR_PERFECT_SOLVE;

  const oldLevel = user.level;
  user.xp += xpGained;
  user.level = calculateLevel(user.xp);
  user.totalProblemsSolved += 1;
  user.problemsSolvedByDifficulty[difficulty] += 1;

  await user.save();

  const leveledUp = user.level > oldLevel;

  // Check for achievements
  await checkAndUnlockAchievements(userId);

  return {
    xpGained,
    newLevel: user.level,
    leveledUp,
  };
}

// Update streak
export async function updateStreak(userId: mongoose.Types.ObjectId): Promise<{ streakUpdated: boolean; streakBonus: number }> {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActivity = user.lastActivityDate
    ? new Date(user.lastActivityDate)
    : null;
  const lastActivityDate = lastActivity ? new Date(lastActivity.setHours(0, 0, 0, 0)) : null;

  let streakUpdated = false;
  let streakBonus = 0;

  if (!lastActivityDate) {
    // First activity
    user.currentStreak = 1;
    user.lastActivityDate = today;
    streakUpdated = true;
  } else {
    const daysDiff = Math.floor((today.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day, no change
    } else if (daysDiff === 1) {
      // Consecutive day
      user.currentStreak += 1;
      user.lastActivityDate = today;
      streakUpdated = true;
      streakBonus = user.currentStreak * XP_PER_STREAK_DAY;
      user.xp += streakBonus;
    } else {
      // Streak broken
      user.currentStreak = 1;
      user.lastActivityDate = today;
      streakUpdated = true;
    }
  }

  if (user.currentStreak > user.longestStreak) {
    user.longestStreak = user.currentStreak;
  }

  user.level = calculateLevel(user.xp);
  await user.save();

  // Check for streak achievements
  await checkAndUnlockAchievements(userId);

  return { streakUpdated, streakBonus };
}

// Initialize default achievements
export async function initializeAchievements(): Promise<void> {
  const achievements = [
    {
      id: 'first-problem',
      name: 'First Steps',
      description: 'Solve your first problem',
      icon: '🎯',
      category: 'milestone' as const,
      requirement: { type: 'problems' as const, value: 1 },
      xpReward: 50,
    },
    {
      id: '10-problems',
      name: 'Getting Started',
      description: 'Solve 10 problems',
      icon: '🌟',
      category: 'milestone' as const,
      requirement: { type: 'problems' as const, value: 10 },
      xpReward: 100,
    },
    {
      id: '50-problems',
      name: 'Problem Solver',
      description: 'Solve 50 problems',
      icon: '🏆',
      category: 'milestone' as const,
      requirement: { type: 'problems' as const, value: 50 },
      xpReward: 250,
    },
    {
      id: '100-problems',
      name: 'Master Solver',
      description: 'Solve 100 problems',
      icon: '👑',
      category: 'milestone' as const,
      requirement: { type: 'problems' as const, value: 100 },
      xpReward: 500,
    },
    {
      id: 'streak-3',
      name: 'On Fire',
      description: 'Maintain a 3-day streak',
      icon: '🔥',
      category: 'streak' as const,
      requirement: { type: 'streak' as const, value: 3 },
      xpReward: 50,
    },
    {
      id: 'streak-7',
      name: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: '💪',
      category: 'streak' as const,
      requirement: { type: 'streak' as const, value: 7 },
      xpReward: 150,
    },
    {
      id: 'streak-30',
      name: 'Dedicated',
      description: 'Maintain a 30-day streak',
      icon: '⚡',
      category: 'streak' as const,
      requirement: { type: 'streak' as const, value: 30 },
      xpReward: 500,
    },
    {
      id: 'easy-master',
      name: 'Easy Master',
      description: 'Solve 25 easy problems',
      icon: '✅',
      category: 'difficulty' as const,
      requirement: { type: 'difficulty' as const, value: 25, difficulty: 'easy' as const },
      xpReward: 100,
    },
    {
      id: 'medium-master',
      name: 'Medium Master',
      description: 'Solve 20 medium problems',
      icon: '🎖️',
      category: 'difficulty' as const,
      requirement: { type: 'difficulty' as const, value: 20, difficulty: 'medium' as const },
      xpReward: 200,
    },
    {
      id: 'hard-master',
      name: 'Hard Master',
      description: 'Solve 10 hard problems',
      icon: '💎',
      category: 'difficulty' as const,
      requirement: { type: 'difficulty' as const, value: 10, difficulty: 'hard' as const },
      xpReward: 500,
    },
    {
      id: 'level-5',
      name: 'Rising Star',
      description: 'Reach level 5',
      icon: '⭐',
      category: 'milestone' as const,
      requirement: { type: 'xp' as const, value: calculateXPForLevel(5) },
      xpReward: 100,
    },
    {
      id: 'level-10',
      name: 'Expert',
      description: 'Reach level 10',
      icon: '🌟',
      category: 'milestone' as const,
      requirement: { type: 'xp' as const, value: calculateXPForLevel(10) },
      xpReward: 250,
    },
    {
      id: 'level-20',
      name: 'Master',
      description: 'Reach level 20',
      icon: '👑',
      category: 'milestone' as const,
      requirement: { type: 'xp' as const, value: calculateXPForLevel(20) },
      xpReward: 500,
    },
  ];

  for (const achievement of achievements) {
    await Achievement.findOneAndUpdate(
      { id: achievement.id },
      achievement,
      { upsert: true, new: true }
    );
  }
}

// Check and unlock achievements
export async function checkAndUnlockAchievements(userId: mongoose.Types.ObjectId): Promise<string[]> {
  const user = await User.findById(userId);
  if (!user) return [];

  const allAchievements = await Achievement.find();
  const newlyUnlocked: string[] = [];

  for (const achievement of allAchievements) {
    if (user.achievements.includes(achievement.id)) continue;

    let shouldUnlock = false;

    switch (achievement.requirement.type) {
      case 'xp':
        shouldUnlock = user.xp >= achievement.requirement.value;
        break;
      case 'streak':
        shouldUnlock = user.currentStreak >= achievement.requirement.value;
        break;
      case 'problems':
        shouldUnlock = user.totalProblemsSolved >= achievement.requirement.value;
        break;
      case 'difficulty':
        const difficultyCount = user.problemsSolvedByDifficulty[achievement.requirement.difficulty!] || 0;
        shouldUnlock = difficultyCount >= achievement.requirement.value;
        break;
    }

    if (shouldUnlock) {
      user.achievements.push(achievement.id);
      user.xp += achievement.xpReward;
      user.level = calculateLevel(user.xp);
      newlyUnlocked.push(achievement.id);
    }
  }

  if (newlyUnlocked.length > 0) {
    await user.save();
  }

  return newlyUnlocked;
}

// Get or create today's daily challenge
export async function getTodayChallenge(): Promise<any> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let challenge = await DailyChallenge.findOne({ date: today });

  if (!challenge) {
    // Select a random question for today
    const randomQuestion = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    challenge = await DailyChallenge.create({
      date: today,
      questionId: randomQuestion.id,
      difficulty: randomQuestion.difficulty,
      xpReward: 50,
      participants: [],
      completions: [],
    });
  }

  return challenge;
}

// Complete daily challenge
export async function completeDailyChallenge(
  userId: mongoose.Types.ObjectId
): Promise<{ xpGained: number; alreadyCompleted: boolean }> {
  const challenge = await getTodayChallenge();
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const alreadyCompleted = challenge.completions.some(
    (id: mongoose.Types.ObjectId) => id.toString() === userId.toString()
  );

  if (alreadyCompleted) {
    return { xpGained: 0, alreadyCompleted: true };
  }

  challenge.completions.push(userId);
  if (!challenge.participants.some((id: mongoose.Types.ObjectId) => id.toString() === userId.toString())) {
    challenge.participants.push(userId);
  }
  await challenge.save();

  user.xp += challenge.xpReward;
  user.level = calculateLevel(user.xp);
  await user.save();

  await checkAndUnlockAchievements(userId);

  return { xpGained: challenge.xpReward, alreadyCompleted: false };
}

// Get leaderboard
export async function getLeaderboard(
  period: 'daily' | 'weekly' | 'monthly' | 'all-time',
  limit: number = 100
): Promise<any[]> {
  const now = new Date();
  let periodStart: Date;

  switch (period) {
    case 'daily':
      periodStart = new Date(now.setHours(0, 0, 0, 0));
      break;
    case 'weekly':
      const dayOfWeek = now.getDay();
      periodStart = new Date(now.setDate(now.getDate() - dayOfWeek));
      periodStart.setHours(0, 0, 0, 0);
      break;
    case 'monthly':
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'all-time':
      periodStart = new Date(0);
      break;
  }

  // For all-time, use User model directly
  if (period === 'all-time') {
    const users = await User.find()
      .select('name email xp level totalProblemsSolved')
      .sort({ xp: -1 })
      .limit(limit)
      .lean();

    return users.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));
  }

  // For other periods, use LeaderboardEntry
  const entries = await LeaderboardEntry.find({
    period,
    periodStart: { $gte: periodStart },
  })
    .populate('userId', 'name email')
    .sort({ xp: -1 })
    .limit(limit)
    .lean();

  return entries.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

// Update leaderboard entry
export async function updateLeaderboardEntry(
  userId: mongoose.Types.ObjectId,
  period: 'daily' | 'weekly' | 'monthly'
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) return;

  const now = new Date();
  let periodStart: Date;

  switch (period) {
    case 'daily':
      periodStart = new Date(now.setHours(0, 0, 0, 0));
      break;
    case 'weekly':
      const dayOfWeek = now.getDay();
      periodStart = new Date(now.setDate(now.getDate() - dayOfWeek));
      periodStart.setHours(0, 0, 0, 0);
      break;
    case 'monthly':
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  await LeaderboardEntry.findOneAndUpdate(
    { userId, period, periodStart },
    {
      userId,
      xp: user.xp,
      level: user.level,
      period,
      periodStart,
    },
    { upsert: true, new: true }
  );
}






