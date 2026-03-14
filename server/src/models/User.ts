import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string; // Optional for OAuth users
  role: 'user' | 'admin';
  emailVerified: boolean;
  googleId?: string;
  avatar?: string;
  bio?: string;
  // Gamification fields
  xp: number;
  level: number;
  achievements: string[];
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date;
  totalProblemsSolved: number;
  problemsSolvedByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String }, // Optional for OAuth users (validated in controller)
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    emailVerified: { type: Boolean, default: false },
    googleId: { type: String, sparse: true, unique: true },
    avatar: { type: String },
    bio: { type: String, maxlength: 500 },
    // Gamification fields
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    achievements: { type: [String], default: [] },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date },
    totalProblemsSolved: { type: Number, default: 0 },
    problemsSolvedByDifficulty: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);

