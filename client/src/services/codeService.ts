import api from './api';

export type Language = 'javascript' | 'python' | 'c' | 'cpp' | 'typescript';

export interface ExecuteCodeRequest {
  language: Language;
  code: string;
}

export interface ExecuteCodeResponse {
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed?: number;
}

export interface ExecutionItem {
  _id: string;
  language: string;
  code: string;
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed: number;
  createdAt: string;
}

export interface HistoryResponse {
  items: ExecutionItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StatsResponse {
  totalExecutions: number;
  codeSaved: number;
  aiQueries: number;
  languageStats?: Array<{ _id: string; count: number }>;
  successCount?: number;
  errorCount?: number;
}

export interface ExecutionStep {
  lineNumber: number;
  code: string;
  variables: Record<string, any>;
  callStack: string[];
  output?: string;
  error?: string;
  timestamp: number;
}

export interface VisualizationResponse {
  steps: ExecutionStep[];
  totalSteps: number;
  executionTime: number;
  finalOutput?: string;
  error?: string;
}

export const codeService = {
  async executeCode(data: ExecuteCodeRequest): Promise<ExecuteCodeResponse> {
    const response = await api.post<ExecuteCodeResponse>('/execute', data);
    return response.data;
  },
  async getHistory(page = 1, limit = 20): Promise<HistoryResponse> {
    const response = await api.get<HistoryResponse>(`/execute/history`, {
      params: { page, limit },
    });
    return response.data;
  },
  async getStats(): Promise<StatsResponse> {
    const response = await api.get<StatsResponse>(`/execute/stats`);
    return response.data;
  },
  async visualizeCode(data: ExecuteCodeRequest): Promise<VisualizationResponse> {
    const response = await api.post<VisualizationResponse>('/execute/visualize', data);
    return response.data;
  },
};

