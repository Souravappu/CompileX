import api from './api';
import { Language } from './codeService';

export interface ChatRequest {
  message: string;
  code?: string;
  language?: Language;
}

export interface ChatResponse {
  response: string;
}

export interface AnalyzeCodeRequest {
  code: string;
  language: Language;
}

export interface AnalyzeCodeResponse {
  analysis: string;
}

export interface ExplainErrorRequest {
  error: string;
  code: string;
  language: Language;
}

export interface ExplainErrorResponse {
  explanation: string;
}

export const aiService = {
  async chat(data: ChatRequest): Promise<string> {
    const response = await api.post<ChatResponse>('/ai/chat', data);
    try {
      const current = parseInt(localStorage.getItem('aiQueries') || '0', 10) || 0;
      localStorage.setItem('aiQueries', String(current + 1));
    } catch {}
    return response.data.response;
  },

  async analyzeCode(data: AnalyzeCodeRequest): Promise<string> {
    const response = await api.post<AnalyzeCodeResponse>('/ai/analyze', data);
    try {
      const current = parseInt(localStorage.getItem('aiQueries') || '0', 10) || 0;
      localStorage.setItem('aiQueries', String(current + 1));
    } catch {}
    return response.data.analysis;
  },

  async explainError(data: ExplainErrorRequest): Promise<string> {
    const response = await api.post<ExplainErrorResponse>('/ai/explain-error', data);
    try {
      const current = parseInt(localStorage.getItem('aiQueries') || '0', 10) || 0;
      localStorage.setItem('aiQueries', String(current + 1));
    } catch {}
    return response.data.explanation;
  },
};

