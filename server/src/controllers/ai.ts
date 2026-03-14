import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getAIResponse } from '../services/aiService';

export const chatWithAI = async (req: AuthRequest, res: Response) => {
  try {
    const { message, code, language } = req.body;

    const response = await getAIResponse(message, code, language);

    res.json({ response });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ error: 'AI service unavailable' });
  }
};

export const analyzeCode = async (req: AuthRequest, res: Response) => {
  try {
    const { code, language } = req.body;

    const analysis = await getAIResponse(
      `Analyze this ${language} code for potential improvements, bugs, and best practices.`,
      code,
      language
    );

    res.json({ analysis });
  } catch (error) {
    console.error('Code analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
};

export const explainError = async (req: AuthRequest, res: Response) => {
  try {
    const { error, code, language } = req.body;

    const explanation = await getAIResponse(
      `Explain this error in simple terms and suggest how to fix it: ${error}`,
      code,
      language
    );

    res.json({ explanation });
  } catch (error) {
    console.error('Error explanation failed:', error);
    res.status(500).json({ error: 'Explanation failed' });
  }
};

