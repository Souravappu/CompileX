import { Request, Response } from 'express';
import InterviewSession, { IInterviewSession } from '../models/InterviewSession';
import { executeCodeInDocker } from '../services/dockerService';
import { QUESTIONS } from '../data/interviewQuestions';
import { executeAllTestCases, estimateComplexity } from '../services/testCaseExecutor';
import {
  awardXPForProblem,
  updateStreak,
  updateLeaderboardEntry,
} from '../services/gamificationService';
import mongoose from 'mongoose';

export const getQuestions = async (req: Request, res: Response) => {
  try {
    res.json(QUESTIONS);
  } catch (error: any) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch questions' });
  }
};

export const createSession = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId; // Use userId from optionalAuth
    
    // If no userId, return null (client should use localStorage for anonymous users)
    if (!userId) {
      return res.json(null);
    }

    const { questionId, language, mode } = req.body;

    if (!questionId || !language) {
      return res.status(400).json({ error: 'questionId and language are required' });
    }

    const selectedMode = {
      id: mode?.id || 'practice-custom',
      name: mode?.name || 'Custom Practice',
      duration: mode?.duration || 300,
    };

    // Find the question
    const question = QUESTIONS.find((q) => q.id === questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check if there's an active session for this question and language
    const existingSession = await InterviewSession.findOne({
      userId,
      questionId,
      language,
      status: 'in-progress',
      ...(selectedMode.id ? { modeId: selectedMode.id } : {}),
    });

    if (existingSession) {
      return res.json(existingSession);
    }

    // Create new session
    const session = new InterviewSession({
      userId,
      questionId: question.id,
      questionTitle: question.title,
      questionDescription: question.description,
      difficulty: question.difficulty,
      language,
      code: question.starterCode?.[language] || '',
      status: 'in-progress',
      startTime: new Date(),
      lastUpdated: new Date(),
      modeId: selectedMode.id,
      modeName: selectedMode.name,
      modeDuration: selectedMode.duration,
    });

    await session.save();
    res.status(201).json(session);
  } catch (error: any) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: error.message || 'Failed to create session' });
  }
};

export const getActiveSession = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    
    // If no userId, return null (client should use localStorage)
    if (!userId) {
      return res.json(null);
    }

    const { questionId, modeId } = req.query as { questionId?: string; modeId?: string };

    const query: any = {
      userId,
      status: 'in-progress',
    };

    if (questionId) {
      query.questionId = questionId;
    }
    if (modeId) {
      query.modeId = modeId;
    }

    const session = await InterviewSession.findOne(query).sort({ lastUpdated: -1 });

    if (!session) {
      return res.json(null);
    }

    res.json(session);
  } catch (error: any) {
    console.error('Error fetching active session:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch session' });
  }
};

export const getSessionById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Please log in to view session' });
    }

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json(session);
  } catch (error: any) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch session' });
  }
};

export const updateSession = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;
    const { code, timeSpent, status, language } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Please log in to update session' });
    }

    // Handle local sessions
    if (sessionId.startsWith('local_')) {
      return res.status(400).json({ error: 'Local sessions cannot be updated on server' });
    }

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update fields
    if (code !== undefined) session.code = code;
    if (timeSpent !== undefined) session.timeSpent = timeSpent;
    if (status) session.status = status;
    if (language && language !== session.language) {
      // Language change - update code to new language starter code
      const question = QUESTIONS.find((q) => q.id === session.questionId);
      if (question && question.starterCode?.[language]) {
        session.language = language;
        // Only update code if it's still the starter code
        if (session.code === question.starterCode?.[session.language] || !session.code.trim()) {
          session.code = question.starterCode[language];
        }
      }
    }
    session.lastUpdated = new Date();

    if (status === 'completed' || status === 'abandoned') {
      session.endTime = new Date();
    }

    await session.save();
    res.json(session);
  } catch (error: any) {
    console.error('Error updating session:', error);
    res.status(500).json({ error: error.message || 'Failed to update session' });
  }
};

export const submitSolution = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;
    const { code } = req.body;

    // Handle local sessions (don't require userId)
    if (sessionId.startsWith('local_')) {
      return res.status(400).json({ error: 'Local sessions cannot be submitted to server' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Please log in to submit solutions with test cases' });
    }

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Find the question to get test cases
    const question = QUESTIONS.find((q) => q.id === session.questionId);
    
    console.log(`[Submit] Question ID: ${session.questionId}, Found: ${!!question}`);
    console.log(`[Submit] Question test cases: ${question?.testCases?.length || 0}`);
    console.log(`[Submit] Language: ${session.language}, Code length: ${(code || session.code).length}`);
    
    // Execute the code
    let output = '';
    let error = '';
    let testResults: Array<{
      input: string;
      expectedOutput: string;
      actualOutput: string;
      passed: boolean;
      executionTime: number;
      memoryUsed: number;
      error?: string;
      description?: string;
    }> = [];
    let allTestsPassed = false;
    let testSummary: {
      totalTests: number;
      passedTests: number;
      failedTests: number;
      totalExecutionTime: number;
      averageExecutionTime: number;
      maxMemoryUsed: number;
      results: typeof testResults;
    } | null = null;
    let complexity: { timeComplexity: string; spaceComplexity: string } | null = null;

    try {
      // If we have test cases, run them individually
      if (question?.testCases && question.testCases.length > 0) {
        console.log(`[Submit] Running ${question.testCases.length} test cases for question ${session.questionId}`);
        try {
          testSummary = await executeAllTestCases(
            session.language,
            code || session.code,
            session.questionId
          );
          
          console.log(`[Submit] Test summary received:`, JSON.stringify({
            totalTests: testSummary.totalTests,
            passedTests: testSummary.passedTests,
            resultsCount: testSummary.results.length
          }));
          
          testResults = testSummary.results;
          allTestsPassed = testSummary.passedTests === testSummary.totalTests;
          
          // Use first result for output display
          if (testSummary.results.length > 0) {
            const firstResult = testSummary.results[0];
            output = firstResult.actualOutput;
            error = firstResult.error;
          }
        } catch (testError: any) {
          console.error('[Submit] Test case execution error:', testError);
          console.error('[Submit] Error stack:', testError.stack);
          // Fallback to normal execution if test cases fail
          const result = await executeCodeInDocker(session.language, code || session.code);
          output = result.output || '';
          error = result.error || testError.message || 'Test case execution failed';
          allTestsPassed = false;
        }
      } else {
        // No test cases, just execute normally
        console.log(`[Submit] No test cases found for question ${session.questionId}, executing normally`);
        const result = await executeCodeInDocker(session.language, code || session.code);
        output = result.output || '';
        error = result.error || '';
        allTestsPassed = !error && !!output;
      }
      
      // Estimate complexity
      if (question) {
        try {
          complexity = estimateComplexity(code || session.code, session.language);
          console.log(`[Submit] Complexity estimated:`, complexity);
        } catch (complexityError: any) {
          console.error('[Submit] Complexity estimation error:', complexityError);
        }
      }
    } catch (err: any) {
      console.error('[Submit] Execution error:', err);
      console.error('[Submit] Error stack:', err.stack);
      error = err.message || 'Execution failed';
    }

    // Save submission with test results
    session.submissions.push({
      code: code || session.code,
      output,
      error,
      submittedAt: new Date(),
    });

    // Update custom test cases if we have results
    if (testResults.length > 0) {
      session.customTestCases = testResults.map(tr => ({
        input: tr.input,
        expectedOutput: tr.expectedOutput,
        actualOutput: tr.actualOutput,
        passed: tr.passed,
      }));
    }

    session.code = code || session.code;
    session.lastUpdated = new Date();

    // Mark as completed if solution is successful (no errors and tests pass)
    const isSuccessful = !error && (allTestsPassed || (output && !question?.testCases));
    if (isSuccessful && session.status === 'in-progress') {
      session.status = 'completed';
      session.endTime = new Date();

      // Award gamification rewards if user is logged in
      if (userId) {
        try {
          // Check if this is first solve for this question
          const previousSolves = await InterviewSession.countDocuments({
            userId,
            questionId: session.questionId,
            status: 'completed',
            _id: { $ne: session._id },
          });
          const isFirstSolve = previousSolves === 0;

          // Award XP
          const xpResult = await awardXPForProblem(
            new mongoose.Types.ObjectId(userId),
            session.difficulty,
            isFirstSolve,
            false // TODO: Check if solution is perfect
          );

          // Update streak
          await updateStreak(new mongoose.Types.ObjectId(userId));

          // Update leaderboard
          await updateLeaderboardEntry(new mongoose.Types.ObjectId(userId), 'daily');
          await updateLeaderboardEntry(new mongoose.Types.ObjectId(userId), 'weekly');
          await updateLeaderboardEntry(new mongoose.Types.ObjectId(userId), 'monthly');

          // Add gamification data to response
          (session as any).gamification = {
            xpGained: xpResult.xpGained,
            newLevel: xpResult.newLevel,
            leveledUp: xpResult.leveledUp,
          };
        } catch (gamificationError) {
          console.error('Gamification error:', gamificationError);
          // Don't fail the request if gamification fails
        }
      }
    }

    await session.save();
    
    // Build response - always include testResults and testSummary (even if empty/null)
    const response: any = {
      success: !error && (allTestsPassed || (output && !question?.testCases)),
      output: output || '',
      error: error || undefined,
      session,
    };
    
    // Always include testResults (empty array if no results)
    if (testResults.length > 0) {
      response.testResults = testResults;
    } else if (testSummary && testSummary.results.length > 0) {
      response.testResults = testSummary.results;
    } else {
      response.testResults = [];
    }
    
    // Always include testSummary if it exists
    if (testSummary) {
      response.testSummary = {
        totalTests: testSummary.totalTests,
        passedTests: testSummary.passedTests,
        failedTests: testSummary.failedTests,
        averageExecutionTime: testSummary.averageExecutionTime,
        maxMemoryUsed: testSummary.maxMemoryUsed,
      };
    } else {
      response.testSummary = null;
    }
    
    // Always include complexity if it exists
    if (complexity) {
      response.complexity = complexity;
    } else {
      response.complexity = null;
    }
    
    // Include gamification if available
    if ((session as any).gamification) {
      response.gamification = (session as any).gamification;
    }
    
    console.log('[Submit] Sending response:', JSON.stringify({
      success: response.success,
      testResultsCount: response.testResults?.length || 0,
      hasTestSummary: !!response.testSummary,
      testSummaryTotal: response.testSummary?.totalTests || 0,
      hasComplexity: !!response.complexity,
      error: response.error
    }, null, 2));
    res.json(response);
  } catch (error: any) {
    console.error('Error submitting solution:', error);
    res.status(500).json({ error: error.message || 'Failed to submit solution' });
  }
};

export const getSessionHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { page = 1, limit = 20, status } = req.query;

    const query: any = { userId };
    if (status) {
      query.status = status;
    }

    const sessions = await InterviewSession.find(query)
      .sort({ lastUpdated: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await InterviewSession.countDocuments(query);

    res.json({
      sessions,
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error: any) {
    console.error('Error fetching session history:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch session history' });
  }
};

