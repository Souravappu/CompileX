import mongoose, { Schema, Document } from 'mongoose';

export interface ILeaderboardEntry extends Document {
  userId: mongoose.Types.ObjectId;
  xp: number;
  level: number;
  rank: number;
  period: 'daily' | 'weekly' | 'monthly' | 'all-time';
  periodStart: Date;
  periodEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LeaderboardEntrySchema = new Schema<ILeaderboardEntry>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    rank: { type: Number },
    period: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'all-time'],
      required: true,
      index: true,
    },
    periodStart: { type: Date, required: true, index: true },
    periodEnd: { type: Date },
  },
  { timestamps: true }
);

LeaderboardEntrySchema.index({ period: 1, xp: -1 });
LeaderboardEntrySchema.index({ period: 1, periodStart: 1, xp: -1 });

export default mongoose.model<ILeaderboardEntry>('LeaderboardEntry', LeaderboardEntrySchema);






