import { Request, Response } from 'express';
import { QUESTIONS, InterviewQuestion } from '../data/interviewQuestions';
import InterviewSession from '../models/InterviewSession';
import { executeCodeInDocker } from '../services/dockerService';
import { getAIResponse } from '../services/aiService';

// Filter questions by various criteria
export const filterQuestions = async (req: Request, res: Response) => {
  try {
    const { topics, difficulty, companies, maxTime, minTime, tags } = req.query;

    let filtered = [...QUESTIONS];

    // Filter by topics
    if (topics) {
      const topicList = Array.isArray(topics) ? topics : [topics];
      filtered = filtered.filter((q) =>
        topicList.some((topic) => q.topics?.includes(topic as string))
      );
    }

    // Filter by tags
    if (tags) {
      const tagList = Array.isArray(tags) ? tags : [tags];
      filtered = filtered.filter((q) =>
        tagList.some((tag) => q.tags?.includes(tag as string))
      );
    }

    // Filter by difficulty
    if (difficulty) {
      const difficultyList = Array.isArray(difficulty) ? difficulty : [difficulty];
      filtered = filtered.filter((q) => difficultyList.includes(q.difficulty));
    }

    // Filter by companies
    if (companies) {
      const companyList = Array.isArray(companies) ? companies : [companies];
      filtered = filtered.filter((q) =>
        companyList.some((company) => q.companies?.includes(company as string))
      );
    }

    // Filter by estimated time
    if (minTime) {
      filtered = filtered.filter((q) => (q.estimatedTime || 0) >= Number(minTime));
    }
    if (maxTime) {
      filtered = filtered.filter((q) => (q.estimatedTime || 30) <= Number(maxTime));
    }

    res.json(filtered);
  } catch (error: any) {
    console.error('Error filtering questions:', error);
    res.status(500).json({ error: error.message || 'Failed to filter questions' });
  }
};

// Get available filters metadata
export const getFilterMetadata = async (req: Request, res: Response) => {
  try {
    const topics = new Set<string>();
    const tags = new Set<string>();
    const companies = new Set<string>();
    const difficulties = new Set<string>();

    QUESTIONS.forEach((q) => {
      q.topics?.forEach((t) => topics.add(t));
      q.tags?.forEach((t) => tags.add(t));
      q.companies?.forEach((c) => companies.add(c));
      difficulties.add(q.difficulty);
    });

    res.json({
      topics: Array.from(topics).sort(),
      tags: Array.from(tags).sort(),
      companies: Array.from(companies).sort(),
      difficulties: Array.from(difficulties).sort(),
      timeRange: {
        min: Math.min(...QUESTIONS.map((q) => q.estimatedTime || 5)),
        max: Math.max(...QUESTIONS.map((q) => q.estimatedTime || 30)),
      },
    });
  } catch (error: any) {
    console.error('Error getting filter metadata:', error);
    res.status(500).json({ error: error.message || 'Failed to get filter metadata' });
  }
};

// Create structured mock interview session
export const createMockInterview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ error: 'Please log in to create a mock interview' });
    }

    const { questionCount, difficulty, topics, language, duration } = req.body;

    // Filter questions based on criteria
    let availableQuestions = [...QUESTIONS];
    if (difficulty) {
      availableQuestions = availableQuestions.filter((q) => q.difficulty === difficulty);
    }
    if (topics && topics.length > 0) {
      availableQuestions = availableQuestions.filter((q) =>
        topics.some((topic: string) => q.topics?.includes(topic))
      );
    }

    // Shuffle and select questions
    const shuffled = availableQuestions.sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, questionCount || 3);

    if (selectedQuestions.length === 0) {
      return res.status(400).json({ error: 'No questions match the criteria' });
    }

    // Create sessions for each question
    const sessions = [];
    for (let i = 0; i < selectedQuestions.length; i++) {
      const question = selectedQuestions[i];
      const questionDuration = duration ? duration / selectedQuestions.length : 15 * 60;

      const session = new InterviewSession({
        userId,
        questionId: question.id,
        questionTitle: question.title,
        questionDescription: question.description,
        difficulty: question.difficulty,
        language: language || 'javascript',
        code: question.starterCode?.[language || 'javascript'] || '',
        status: i === 0 ? 'in-progress' : 'in-progress',
        testMode: 'mock-interview',
        questionOrder: selectedQuestions.map((q) => q.id),
        currentQuestionIndex: i,
        modeId: `mock-${questionCount || 3}`,
        modeName: `Mock Interview (${questionCount || 3} questions)`,
        modeDuration: duration || questionDuration * selectedQuestions.length,
      });

      await session.save();
      sessions.push(session);
    }

    res.status(201).json({
      sessions,
      currentSession: sessions[0],
      totalQuestions: selectedQuestions.length,
    });
  } catch (error: any) {
    console.error('Error creating mock interview:', error);
    res.status(500).json({ error: error.message || 'Failed to create mock interview' });
  }
};

// Run custom test case
export const runTestCase = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;
    const { testCase, code } = req.body;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: userId || undefined,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Execute code with test case input
    const result = await executeCodeInDocker(session.language, code || session.code);

    const passed = result.output?.trim() === testCase.expectedOutput?.trim();

    // Update custom test cases
    if (!session.customTestCases) {
      session.customTestCases = [];
    }

    const testCaseResult = {
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: result.output || '',
      passed,
      description: testCase.description,
    };

    session.customTestCases.push(testCaseResult);
    await session.save();

    res.json({
      ...testCaseResult,
      error: result.error,
    });
  } catch (error: any) {
    console.error('Error running test case:', error);
    res.status(500).json({ error: error.message || 'Failed to run test case' });
  }
};

// Get performance insights
export const getPerformanceInsights = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;
    const { code } = req.body;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: userId || undefined,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const question = QUESTIONS.find((q) => q.id === session.questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Use AI to analyze code performance
    const analysisPrompt = `Analyze this ${session.language} code for the problem "${question.title}":
\`\`\`${session.language}
${code || session.code}
\`\`\`

Provide:
1. Time complexity (Big O notation)
2. Space complexity (Big O notation)
3. Common pitfalls or bugs
4. Optimization suggestions
5. Overall code quality assessment`;

    const aiAnalysis = await getAIResponse(analysisPrompt, code || session.code, session.language);

    // Simple complexity estimation (can be enhanced)
    const estimatedComplexity = estimateComplexity(code || session.code, session.language);

    const insights = {
      estimatedComplexity,
      timeComplexity: extractComplexity(aiAnalysis, 'time'),
      spaceComplexity: extractComplexity(aiAnalysis, 'space'),
      pitfalls: extractPitfalls(aiAnalysis),
      optimizations: extractOptimizations(aiAnalysis),
      aiAnalysis,
    };

    // Save insights to session
    session.performanceInsights = insights;
    await session.save();

    res.json(insights);
  } catch (error: any) {
    console.error('Error getting performance insights:', error);
    res.status(500).json({ error: error.message || 'Failed to get performance insights' });
  }
};

// Get session analytics
export const getSessionAnalytics = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ error: 'Please log in to view analytics' });
    }

    const sessions = await InterviewSession.find({ userId });

    const totalSessions = sessions.length;
    const completedSessions = sessions.filter((s) => s.status === 'completed').length;
    const attemptedQuestions = new Set(sessions.map((s) => s.questionId)).size;
    const solvedQuestions = new Set(
      sessions.filter((s) => s.status === 'completed' && !s.submissions.some((sub) => sub.error))
        .map((s) => s.questionId)
    ).size;

    const totalTimeSpent = sessions.reduce((sum, s) => sum + (s.timeSpent || 0), 0);
    const averageTimePerSession = totalSessions > 0 ? totalTimeSpent / totalSessions : 0;

    // Success rate
    const totalSubmissions = sessions.reduce((sum, s) => sum + s.submissions.length, 0);
    const successfulSubmissions = sessions.reduce(
      (sum, s) => sum + s.submissions.filter((sub) => !sub.error).length,
      0
    );
    const successRate = totalSubmissions > 0 ? (successfulSubmissions / totalSubmissions) * 100 : 0;

    // Weak areas (topics with low success rate)
    const topicStats: Record<string, { attempted: number; solved: number }> = {};
    sessions.forEach((s) => {
      const question = QUESTIONS.find((q) => q.id === s.questionId);
      question?.topics?.forEach((topic) => {
        if (!topicStats[topic]) {
          topicStats[topic] = { attempted: 0, solved: 0 };
        }
        topicStats[topic].attempted++;
        if (s.status === 'completed' && !s.submissions.some((sub) => sub.error)) {
          topicStats[topic].solved++;
        }
      });
    });

    const weakAreas = Object.entries(topicStats)
      .map(([topic, stats]) => ({
        topic,
        successRate: stats.attempted > 0 ? (stats.solved / stats.attempted) * 100 : 0,
        attempted: stats.attempted,
        solved: stats.solved,
      }))
      .sort((a, b) => a.successRate - b.successRate)
      .slice(0, 5);

    res.json({
      totalSessions,
      completedSessions,
      attemptedQuestions,
      solvedQuestions,
      totalTimeSpent,
      averageTimePerSession: Math.round(averageTimePerSession),
      successRate: Math.round(successRate * 100) / 100,
      weakAreas,
      topicStats,
    });
  } catch (error: any) {
    console.error('Error getting session analytics:', error);
    res.status(500).json({ error: error.message || 'Failed to get analytics' });
  }
};

// Generate post-session recap
export const generateRecap = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: userId || undefined,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const question = QUESTIONS.find((q) => q.id === session.questionId);

    const recapPrompt = `Generate a post-session recap for an interview practice session:
- Problem: ${question?.title || session.questionTitle}
- Time spent: ${Math.round(session.timeSpent / 60)} minutes
- Submissions: ${session.submissions.length}
- Status: ${session.status}

Provide:
1. A brief summary of what went well
2. Blockers or challenges encountered
3. Recommended follow-up questions or resources
4. Key strengths demonstrated`;

    const recapText = await getAIResponse(recapPrompt, session.code, session.language);

    // Parse recap (simple extraction, can be enhanced)
    const recap = {
      summary: extractSection(recapText, 'summary') || recapText,
      blockers: extractList(recapText, 'blocker'),
      recommendations: extractList(recapText, 'recommendation'),
      strengths: extractList(recapText, 'strength'),
      generatedAt: new Date(),
    };

    session.recap = recap;
    await session.save();

    res.json(recap);
  } catch (error: any) {
    console.error('Error generating recap:', error);
    res.status(500).json({ error: error.message || 'Failed to generate recap' });
  }
};

// Share session
export const shareSession = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;

    const session = await InterviewSession.findOne({
      _id: sessionId,
      userId: userId || undefined,
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Generate shareable link
    const sharedLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/interview/session/${sessionId}`;

    session.sharedLink = sharedLink;
    session.isShared = true;
    await session.save();

    res.json({ sharedLink, session });
  } catch (error: any) {
    console.error('Error sharing session:', error);
    res.status(500).json({ error: error.message || 'Failed to share session' });
  }
};

// Helper functions
function estimateComplexity(code: string, language: string): string {
  // Simple heuristics (can be enhanced)
  if (code.includes('for') && code.includes('for')) {
    return 'O(n²)';
  }
  if (code.includes('for') || code.includes('while')) {
    return 'O(n)';
  }
  return 'O(1)';
}

function extractComplexity(text: string, type: 'time' | 'space'): string {
  const regex = new RegExp(`${type}\\s*complexity[\\s:]*O\\([^)]+\\)`, 'i');
  const match = text.match(regex);
  return match ? match[0] : 'Unknown';
}

function extractPitfalls(text: string): string[] {
  const pitfalls: string[] = [];
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.toLowerCase().includes('pitfall') || line.toLowerCase().includes('issue')) {
      pitfalls.push(line.trim());
    }
  }
  return pitfalls.slice(0, 5);
}

function extractOptimizations(text: string): string[] {
  const optimizations: string[] = [];
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.toLowerCase().includes('optimize') || line.toLowerCase().includes('improve')) {
      optimizations.push(line.trim());
    }
  }
  return optimizations.slice(0, 5);
}

function extractSection(text: string, section: string): string | null {
  const regex = new RegExp(`${section}[\\s:]*([^\\n]+(?:\\n(?!\\w+[\\s:])[^\\n]+)*)`, 'i');
  const match = text.match(regex);
  return match ? match[1].trim() : null;
}

function extractList(text: string, keyword: string): string[] {
  const items: string[] = [];
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.toLowerCase().includes(keyword) && (line.includes('-') || line.includes('•'))) {
      items.push(line.replace(/^[-•]\s*/, '').trim());
    }
  }
  return items.slice(0, 5);
}











