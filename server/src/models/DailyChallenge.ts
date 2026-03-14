import mongoose, { Schema, Document } from 'mongoose';

export interface IDailyChallenge extends Document {
  date: Date;
  questionId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  participants: mongoose.Types.ObjectId[];
  completions: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const DailyChallengeSchema = new Schema<IDailyChallenge>(
  {
    date: { type: Date, required: true, unique: true },
    questionId: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    xpReward: { type: Number, default: 50 },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    completions: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

DailyChallengeSchema.index({ date: 1 });

export default mongoose.model<IDailyChallenge>('DailyChallenge', DailyChallengeSchema);






