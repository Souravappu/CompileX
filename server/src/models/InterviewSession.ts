import mongoose, { Schema, Document } from 'mongoose';

export interface IInterviewSession extends Document {
  userId: mongoose.Types.ObjectId;
  questionId: string;
  questionTitle: string;
  questionDescription: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  code: string;
  status: 'in-progress' | 'completed' | 'abandoned';
  startTime: Date;
  lastUpdated: Date;
  endTime?: Date;
  submissions: Array<{
    code: string;
    output?: string;
    error?: string;
    submittedAt: Date;
  }>;
  timeSpent: number; // in seconds
  modeId?: string;
  modeName?: string;
  modeDuration?: number; // seconds
  // Enhanced features
  testMode?: 'practice' | 'mock-interview' | 'review';
  questionOrder?: string[]; // For structured test modes
  currentQuestionIndex?: number; // For multi-question modes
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
    createdAt: Date;
  }>;
  recap?: {
    summary: string;
    blockers: string[];
    recommendations: string[];
    strengths: string[];
    generatedAt: Date;
  };
  sharedLink?: string; // For collaboration
  isShared?: boolean;
}

const InterviewSessionSchema = new Schema<IInterviewSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: {
      type: String,
      required: true,
    },
    questionTitle: {
      type: String,
      required: true,
    },
    questionDescription: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    language: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    submissions: [
      {
        code: String,
        output: String,
        error: String,
        submittedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    timeSpent: {
      type: Number,
      default: 0,
    },
    modeId: {
      type: String,
    },
    modeName: {
      type: String,
    },
    modeDuration: {
      type: Number,
    },
    testMode: {
      type: String,
      enum: ['practice', 'mock-interview', 'review'],
      default: 'practice',
    },
    questionOrder: {
      type: [String],
      default: [],
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    customTestCases: [
      {
        input: String,
        expectedOutput: String,
        actualOutput: String,
        passed: Boolean,
        description: String,
      },
    ],
    performanceInsights: {
      estimatedComplexity: String,
      timeComplexity: String,
      spaceComplexity: String,
      pitfalls: [String],
      optimizations: [String],
      aiAnalysis: String,
    },
    annotations: [
      {
        lineNumber: Number,
        content: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    recap: {
      summary: String,
      blockers: [String],
      recommendations: [String],
      strengths: [String],
      generatedAt: Date,
    },
    sharedLink: String,
    isShared: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
InterviewSessionSchema.index({ userId: 1, status: 1 });
InterviewSessionSchema.index({ userId: 1, questionId: 1, status: 1 });

export default mongoose.model<IInterviewSession>('InterviewSession', InterviewSessionSchema);

