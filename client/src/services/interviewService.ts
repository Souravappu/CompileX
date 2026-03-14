import api from './api';
import { Language } from './codeService';

// Re-export Language type for convenience
export type { Language };

export interface InterviewQuestion {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  constraints?: string[];
  starterCode?: {
    [key: string]: string;
  };
  hints?: string[];
  progressiveHints?: Array<{
    level: 'nudge' | 'approach' | 'pseudocode';
    content: string;
  }>;
  solutionOutline?: string;
  referenceSolutions?: {
    [key: string]: string;
  };
  tags?: string[];
  topics?: string[];
  companies?: string[];
  estimatedTime?: number;
  frequency?: number;
  testCases?: Array<{
    input: string;
    expectedOutput: string;
    description?: string;
  }>;
}

export interface PracticeModeInfo {
  id: string;
  name: string;
  duration: number;
  questions?: number;
}

export interface InterviewSession {
  _id: string;
  userId: string;
  questionId: string;
  questionTitle: string;
  questionDescription: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  code: string;
  status: 'in-progress' | 'completed' | 'abandoned';
  startTime: string;
  lastUpdated: string;
  endTime?: string;
  submissions: Array<{
    code: string;
    output?: string;
    error?: string;
    submittedAt: string;
  }>;
  timeSpent: number;
  modeId?: string;
  modeName?: string;
  modeDuration?: number;
  testMode?: 'practice' | 'mock-interview' | 'review';
  questionOrder?: string[];
  currentQuestionIndex?: number;
  customTestCases?: Array<{
    input: string;
    expectedOutput: string;
    actualOutput?: string;
    passed?: boolean;
    description?: string;
  }>;
  performanceInsights?: {
    estimatedComplexity?: string;
    timeComplexity?: string;
    spaceComplexity?: string;
    pitfalls?: string[];
    optimizations?: string[];
    aiAnalysis?: string;
  };
  annotations?: Array<{
    lineNumber: number;
    content: string;
    createdAt: string;
  }>;
  recap?: {
    summary: string;
    blockers: string[];
    recommendations: string[];
    strengths: string[];
    generatedAt: string;
  };
  sharedLink?: string;
  isShared?: boolean;
}

export interface CreateSessionRequest {
  questionId: string;
  language: Language;
  mode?: PracticeModeInfo;
}

export interface UpdateSessionRequest {
  code?: string;
  timeSpent?: number;
  status?: 'in-progress' | 'completed' | 'abandoned';
  language?: Language;
}

export interface SubmitSolutionRequest {
  code: string;
}

export interface SubmitSolutionResponse {
  success: boolean;
  output: string;
  error?: string;
  session: InterviewSession;
  testResults?: Array<{
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    executionTime: number;
    memoryUsed: number;
    error?: string;
    description?: string;
  }> | null;
  testSummary?: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    averageExecutionTime: number;
    maxMemoryUsed: number;
  } | null;
  complexity?: {
    timeComplexity: string;
    spaceComplexity: string;
  } | null;
  gamification?: {
    xpGained: number;
    newLevel: number;
    leveledUp: boolean;
  };
}

export interface SessionHistoryResponse {
  sessions: InterviewSession[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Local storage key for active session
const ACTIVE_SESSION_KEY = 'interview_active_session';

export const interviewService = {
  // Get all available questions
  async getQuestions(): Promise<InterviewQuestion[]> {
    try {
      // Try to fetch from API first
      const response = await api.get<InterviewQuestion[]>('/interview/questions');
      return response.data;
    } catch (error: any) {
      // Fallback to hardcoded questions if API fails
      console.warn('Failed to fetch questions from API, using local questions');
      return [
      {
        id: 'two-sum',
        title: 'Two Sum',
        description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.`,
        difficulty: 'easy',
        examples: [
          {
            input: 'nums = [2,7,11,15], target = 9',
            output: '[0,1]',
            explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
          },
        ],
        starterCode: {
          javascript: `function twoSum(nums, target) {
    // Your code here
}

// Test case
console.log(twoSum([2,7,11,15], 9)); // Should output [0, 1]`,
          python: `def twoSum(nums, target):
    # Your code here
    pass

# Test case
print(twoSum([2,7,11,15], 9))  # Should output [0, 1]`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Your code here
}

int main() {
    vector<int> nums = {2,7,11,15};
    int target = 9;
    vector<int> result = twoSum(nums, target);
    cout << "[" << result[0] << "," << result[1] << "]" << endl;
    return 0;
}`,
        },
        hints: [
          'Use a hash map to store numbers you have seen along with their indices.',
          'Before inserting the current number, check whether target - current already exists in the map.',
        ],
        solutionOutline: `Scan the array once. For every element, compute its complement and look it up in a map; if found, return the two indices.`,
        referenceSolutions: {
          javascript: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need), i];
    map.set(nums[i], i);
  }
  return [];
}`,
        },
      },
      {
        id: 'reverse-string',
        title: 'Reverse String',
        description: `Write a function that reverses a string. The input string is given as an array of characters s. You must do this by modifying the input array in-place with O(1) extra memory.`,
        difficulty: 'easy',
        examples: [
          {
            input: 's = ["h","e","l","l","o"]',
            output: '["o","l","l","e","h"]',
          },
        ],
        starterCode: {
          javascript: `function reverseString(s) {
    // Your code here
}

// Test case
let s = ["h","e","l","l","o"];
reverseString(s);
console.log(s); // Should output ["o","l","l","e","h"]`,
          python: `def reverseString(s):
    # Your code here
    pass

# Test case
s = ["h","e","l","l","o"]
reverseString(s)
print(s)  # Should output ["o","l","l","e","h"]`,
        },
        hints: [
          'Keep two pointers at both ends of the array and swap the characters.',
          'Continue swapping while left < right to reverse the array in-place.',
        ],
        solutionOutline: `Use a two-pointer approach to swap elements from the outer edges toward the center.`,
        referenceSolutions: {
          javascript: `function reverseString(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    [s[left], s[right]] = [s[right], s[left]];
    left++;
    right--;
  }
}`,
        },
      },
      {
        id: 'longest-substring',
        title: 'Longest Substring Without Repeating Characters',
        description: `Given a string s, find the length of the longest substring without repeating characters.`,
        difficulty: 'medium',
        examples: [
          {
            input: 's = "abcabcbb"',
            output: '3',
            explanation: 'The answer is "abc", with the length of 3.',
          },
        ],
        starterCode: {
          javascript: `function lengthOfLongestSubstring(s) {
    // Your code here
}

// Test case
console.log(lengthOfLongestSubstring("abcabcbb")); // Should output 3`,
          python: `def lengthOfLongestSubstring(s):
    # Your code here
    pass

# Test case
print(lengthOfLongestSubstring("abcabcbb"))  # Should output 3`,
        },
        hints: [
          'Use a sliding window with two pointers and a map of last-seen indices.',
          'When you see a repeated character, move the left pointer to one past its previous index.',
        ],
        solutionOutline: `Maintain a window [left, right]. Update left when duplicates appear and track the maximum window size.`,
        referenceSolutions: {
          javascript: `function lengthOfLongestSubstring(s) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
      left = lastIndex.get(ch) + 1;
    }
    lastIndex.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
        },
      },
    ];
    }
  },

  // Create a new session
  async createSession(data: CreateSessionRequest): Promise<InterviewSession> {
    try {
      const response = await api.post<InterviewSession>('/interview/sessions', data);
      // Save to localStorage for persistence
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      // If user is not authenticated, create a local session
      const localSession: InterviewSession = {
        _id: `local_${Date.now()}`,
        userId: 'local',
        questionId: data.questionId,
        questionTitle: '',
        questionDescription: '',
        difficulty: 'easy',
        language: data.language,
        code: '',
        status: 'in-progress',
        startTime: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        submissions: [],
        timeSpent: 0,
        modeId: data.mode?.id,
        modeName: data.mode?.name,
        modeDuration: data.mode?.duration,
      };
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(localSession));
      return localSession;
    }
  },

  // Get active session (from API or localStorage)
  async getActiveSession(questionId?: string, modeId?: string, language?: string): Promise<InterviewSession | null> {
    try {
      const params: Record<string, string> = {};
      if (questionId) params.questionId = questionId;
      if (modeId) params.modeId = modeId;
      const response = await api.get<InterviewSession | null>('/interview/sessions/active', { params });
      
      // Handle null response (no active session or anonymous user)
      if (!response.data) {
        // Check localStorage
        const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
        if (stored) {
          const session: InterviewSession = JSON.parse(stored);
          const questionMatch = !questionId || session.questionId === questionId;
          const modeMatch = !modeId || session.modeId === modeId;
          const languageMatch = !language || session.language === language;
          if (questionMatch && modeMatch && languageMatch) {
            return session;
          }
        }
        return null;
      }
      
      // If language filter is provided and doesn't match, return null
      if (language && response.data.language !== language) {
        return null;
      }
      
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      // Fallback to localStorage
      try {
        const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
        if (stored) {
          const session: InterviewSession = JSON.parse(stored);
          const questionMatch = !questionId || session.questionId === questionId;
          const modeMatch = !modeId || session.modeId === modeId;
          const languageMatch = !language || session.language === language;
          if (questionMatch && modeMatch && languageMatch) {
            return session;
          }
        }
      } catch (e) {
        // Ignore parse errors
      }
      return null;
    }
  },

  // Get session by ID
  async getSessionById(sessionId: string): Promise<InterviewSession> {
    const response = await api.get<InterviewSession>(`/interview/sessions/${sessionId}`);
    return response.data;
  },

  // Update session (auto-save)
  async updateSession(sessionId: string, data: UpdateSessionRequest): Promise<InterviewSession> {
    try {
      const response = await api.patch<InterviewSession>(`/interview/sessions/${sessionId}`, data);
      // Update localStorage
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(response.data));
      return response.data;
    } catch (error: any) {
      // Update localStorage even if API call fails
      try {
        const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
        if (stored) {
          const session: InterviewSession = JSON.parse(stored);
          if (session._id === sessionId || sessionId.startsWith('local_')) {
            const updated = {
              ...session,
              ...data,
              lastUpdated: new Date().toISOString(),
            };
            localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updated));
            return updated;
          }
        }
      } catch (e) {
        // Ignore errors
      }
      throw error;
    }
  },

  // Run code (quick execution without test cases)
  async runCode(sessionId: string, data: SubmitSolutionRequest): Promise<{
    output: string;
    error?: string;
    executionTime?: number;
    memoryUsed?: number;
  }> {
    const session = this.getSessionFromLocal();
    if (!session) {
      throw new Error('Session not found');
    }

    // Use codeService to execute code directly
    const { codeService } = await import('./codeService');
    try {
      const result = await codeService.executeCode({
        language: session.language as any,
        code: data.code,
      });

      return {
        output: result.output || '',
        error: result.error,
        executionTime: result.executionTime,
        memoryUsed: result.memoryUsed,
      };
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Execution failed';
      return {
        output: '',
        error: errorMsg,
      };
    }
  },

  // Submit solution (with test cases)
  async submitSolution(sessionId: string, data: SubmitSolutionRequest): Promise<SubmitSolutionResponse> {
    // For local sessions, try to use server endpoint if available (for test cases)
    // Otherwise fall back to simple execution
    if (sessionId.startsWith('local_')) {
      const session = this.getSessionFromLocal();
      if (!session || session._id !== sessionId) {
        throw new Error('Session not found');
      }

      // Try to call server endpoint for test case execution (if user is logged in)
      try {
        // Check if we have auth token
        const token = localStorage.getItem('token');
        if (token) {
          // Try to create/get a server session
          const serverSession = await this.createSession({
            questionId: session.questionId,
            language: session.language as any,
            mode: {
              id: session.modeId || 'practice-custom',
              name: session.modeName || 'Custom Practice',
              duration: session.modeDuration || 300,
            },
          });

          if (serverSession && !serverSession._id.startsWith('local_')) {
            // We have a server session, use it for test cases
            const response = await api.post<SubmitSolutionResponse>(
              `/interview/sessions/${serverSession._id}/submit`,
              data
            );
            // Update local session with results
            const updatedLocalSession: InterviewSession = {
              ...session,
              code: data.code,
              lastUpdated: new Date().toISOString(),
            };
            this.saveSessionToLocal(updatedLocalSession);
            return response.data;
          }
        }
      } catch (serverError) {
        // Server endpoint not available or user not logged in, fall back to simple execution
        console.log('Server endpoint not available, using local execution');
      }

      // Fallback: Use codeService for local execution
      const { codeService } = await import('./codeService');
      try {
        const result = await codeService.executeCode({
          language: session.language as any,
          code: data.code,
        });

        // Update session with submission
        const updatedSession: InterviewSession = {
          ...session,
          code: data.code,
          submissions: [
            ...session.submissions,
            {
              code: data.code,
              output: result.output || '',
              error: result.error || '',
              submittedAt: new Date().toISOString(),
            },
          ],
          lastUpdated: new Date().toISOString(),
        };
        this.saveSessionToLocal(updatedSession);

        return {
          success: !result.error,
          output: result.output || '',
          error: result.error,
          session: updatedSession,
        };
      } catch (err: any) {
        const errorMsg = err.response?.data?.error || err.message || 'Execution failed';
        const updatedSession: InterviewSession = {
          ...session,
          code: data.code,
          submissions: [
            ...session.submissions,
            {
              code: data.code,
              error: errorMsg,
              submittedAt: new Date().toISOString(),
            },
          ],
          lastUpdated: new Date().toISOString(),
        };
        this.saveSessionToLocal(updatedSession);

        return {
          success: false,
          output: '',
          error: errorMsg,
          session: updatedSession,
        };
      }
    }

    // Handle server sessions
    try {
      const response = await api.post<SubmitSolutionResponse>(
        `/interview/sessions/${sessionId}/submit`,
        data
      );
      // Update localStorage
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(response.data.session));
      return response.data;
    } catch (error: any) {
      throw error;
    }
  },

  // Get session history
  async getSessionHistory(page = 1, limit = 20, status?: string): Promise<SessionHistoryResponse> {
    const params: any = { page, limit };
    if (status) params.status = status;
    const response = await api.get<SessionHistoryResponse>('/interview/sessions', { params });
    return response.data;
  },

  // Save session to localStorage (for offline persistence)
  saveSessionToLocal(session: InterviewSession): void {
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  },

  // Get session from localStorage
  getSessionFromLocal(): InterviewSession | null {
    try {
      const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      // Ignore parse errors
    }
    return null;
  },

  // Clear active session
  clearActiveSession(): void {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  },

  // Enhanced features - Filter questions
  async filterQuestions(filters: {
    topics?: string[];
    difficulty?: string[];
    companies?: string[];
    maxTime?: number;
    minTime?: number;
    tags?: string[];
  }): Promise<InterviewQuestion[]> {
    const params = new URLSearchParams();
    if (filters.topics) filters.topics.forEach((t) => params.append('topics', t));
    if (filters.difficulty) filters.difficulty.forEach((d) => params.append('difficulty', d));
    if (filters.companies) filters.companies.forEach((c) => params.append('companies', c));
    if (filters.maxTime) params.append('maxTime', String(filters.maxTime));
    if (filters.minTime) params.append('minTime', String(filters.minTime));
    if (filters.tags) filters.tags.forEach((t) => params.append('tags', t));

    const response = await api.get<InterviewQuestion[]>(`/interview/questions/filter?${params.toString()}`);
    return response.data;
  },

  // Get filter metadata
  async getFilterMetadata(): Promise<{
    topics: string[];
    tags: string[];
    companies: string[];
    difficulties: string[];
    timeRange: { min: number; max: number };
  }> {
    const response = await api.get('/interview/questions/filters');
    return response.data;
  },

  // Create mock interview
  async createMockInterview(data: {
    questionCount?: number;
    difficulty?: string;
    topics?: string[];
    language: Language;
    duration?: number;
  }): Promise<{
    sessions: InterviewSession[];
    currentSession: InterviewSession;
    totalQuestions: number;
  }> {
    const response = await api.post('/interview/sessions/mock-interview', data);
    return response.data;
  },

  // Run test case
  async runTestCase(
    sessionId: string,
    testCase: { input: string; expectedOutput: string; description?: string },
    code: string
  ): Promise<{
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
    error?: string;
  }> {
    const response = await api.post(`/interview/sessions/${sessionId}/test-case`, { testCase, code });
    return response.data;
  },

  // Get performance insights
  async getPerformanceInsights(sessionId: string, code: string): Promise<{
    estimatedComplexity: string;
    timeComplexity: string;
    spaceComplexity: string;
    pitfalls: string[];
    optimizations: string[];
    aiAnalysis: string;
  }> {
    const response = await api.post(`/interview/sessions/${sessionId}/insights`, { code });
    return response.data;
  },

  // Generate recap
  async generateRecap(sessionId: string): Promise<{
    summary: string;
    blockers: string[];
    recommendations: string[];
    strengths: string[];
    generatedAt: string;
  }> {
    const response = await api.post(`/interview/sessions/${sessionId}/recap`);
    return response.data;
  },

  // Share session
  async shareSession(sessionId: string): Promise<{ sharedLink: string; session: InterviewSession }> {
    const response = await api.post(`/interview/sessions/${sessionId}/share`);
    return response.data;
  },

  // Get session analytics
  async getSessionAnalytics(): Promise<{
    totalSessions: number;
    completedSessions: number;
    attemptedQuestions: number;
    solvedQuestions: number;
    totalTimeSpent: number;
    averageTimePerSession: number;
    successRate: number;
    weakAreas: Array<{
      topic: string;
      successRate: number;
      attempted: number;
      solved: number;
    }>;
    topicStats: Record<string, { attempted: number; solved: number }>;
  }> {
    const response = await api.get('/interview/analytics');
    return response.data;
  },
};

