import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import CodeExecution from '../models/CodeExecution';
import { executeCodeInDocker } from '../services/dockerService';
import { visualizeCodeExecution } from '../services/codeVisualizer';
import mongoose from 'mongoose';

export const executeCode = async (req: AuthRequest, res: Response) => {
  try {
    const { language, code } = req.body;
    const userId = req.userId;

    if (!language || !code) {
      return res.status(400).json({ error: 'Language and code are required' });
    }

    const startTime = Date.now();

    // Execute code (uses Docker if available, falls back to local execution for JS/TS)
    const result = await executeCodeInDocker(language, code);

    const executionTime = Date.now() - startTime;

    // Save execution to database only if user is authenticated
    if (userId) {
      try {
        const execution = new CodeExecution({
          userId,
          language,
          code,
          output: result.output,
          error: result.error,
          executionTime,
          memoryUsed: result.memoryUsed || 0,
        });

        await execution.save();
      } catch (dbError) {
        // Log but don't fail the request if DB save fails
        console.error('Failed to save execution to database:', dbError);
      }
    }

    res.json({
      output: result.output,
      error: result.error,
      executionTime,
      memoryUsed: result.memoryUsed,
    });
  } catch (error) {
    console.error('Execution error:', error);
    res.status(500).json({ error: 'Code execution failed' });
  }
};

export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.json({ items: [], page: 1, limit: 20, total: 0, totalPages: 1 });
    }

    const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1);
    const limit = Math.min(
      Math.max(parseInt((req.query.limit as string) || '20', 10), 1),
      100
    );
    const skip = (page - 1) * limit;
    const language = req.query.language as string | undefined;

    // Build query
    const query: any = { userId: req.userId };
    if (language && language !== 'all') {
      query.language = { $regex: new RegExp(`^${language}$`, 'i') };
    }

    const [items, total] = await Promise.all([
      CodeExecution.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('userId language code output error executionTime memoryUsed createdAt')
        .lean(),
      CodeExecution.countDocuments(query),
    ]);

    // Ensure items is always an array
    const safeItems = Array.isArray(items) ? items : [];

    res.json({
      items: safeItems,
      page,
      limit,
      total: total || 0,
      totalPages: Math.ceil((total || 0) / limit) || 1,
    });
  } catch (error: any) {
    console.error('Failed to fetch history:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to fetch history',
      items: [],
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 1,
    });
  }
};

export const getStats = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.json({ totalExecutions: 0, codeSaved: 0, aiQueries: 0 });
    }

    const totalExecutions = await CodeExecution.countDocuments({ userId: req.userId });

    // Get language distribution
    const languageStats = await CodeExecution.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Get success/error ratio
    const [successCount, errorCount] = await Promise.all([
      CodeExecution.countDocuments({ 
        userId: req.userId, 
        error: { $exists: false } 
      }),
      CodeExecution.countDocuments({ 
        userId: req.userId, 
        error: { $exists: true, $ne: '' } 
      }),
    ]);

    // Server currently does not persist saved code or AI queries; return 0 for those.
    res.json({
      totalExecutions: totalExecutions || 0,
      codeSaved: 0,
      aiQueries: 0,
      languageStats: languageStats || [],
      successCount: successCount || 0,
      errorCount: errorCount || 0,
    });
  } catch (error: any) {
    console.error('Failed to fetch stats:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to fetch stats',
      totalExecutions: 0,
      codeSaved: 0,
      aiQueries: 0,
    });
  }
};

export const visualizeExecution = async (req: AuthRequest, res: Response) => {
  try {
    const { language, code } = req.body;

    if (!language || !code) {
      return res.status(400).json({ error: 'Language and code are required' });
    }

    const result = await visualizeCodeExecution(language, code);

    res.json(result);
  } catch (error: any) {
    console.error('Visualization error:', error);
    res.status(500).json({ error: error.message || 'Code visualization failed' });
  }
};
