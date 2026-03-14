import mongoose, { Schema, Document } from 'mongoose';

export interface IAchievement extends Document {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'milestone' | 'streak' | 'difficulty' | 'special';
  requirement: {
    type: 'xp' | 'streak' | 'problems' | 'difficulty' | 'custom';
    value: number;
    difficulty?: 'easy' | 'medium' | 'hard';
  };
  xpReward: number;
  createdAt: Date;
}

const AchievementSchema = new Schema<IAchievement>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    category: {
      type: String,
      enum: ['milestone', 'streak', 'difficulty', 'special'],
      required: true,
    },
    requirement: {
      type: {
        type: String,
        enum: ['xp', 'streak', 'problems', 'difficulty', 'custom'],
        required: true,
      },
      value: { type: Number, required: true },
      difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
    },
    xpReward: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IAchievement>('Achievement', AchievementSchema);






