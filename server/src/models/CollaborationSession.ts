import mongoose, { Document, Schema } from 'mongoose';

export type Permission = 'owner' | 'editor' | 'viewer';

export interface ICollaborator {
  userId: mongoose.Types.ObjectId;
  username: string;
  email: string;
  permission: Permission;
  joinedAt: Date;
  cursorPosition?: {
    line: number;
    column: number;
  };
  color?: string; // Color for cursor/selection
}

export interface ICollaborationSession extends Document {
  sessionId: string; // Unique session identifier
  title: string;
  description?: string;
  ownerId: mongoose.Types.ObjectId;
  language: string;
  code: string;
  collaborators: ICollaborator[];
  isPublic: boolean;
  isRecording: boolean;
  recordingData?: Array<{
    timestamp: Date;
    userId: mongoose.Types.ObjectId;
    action: 'edit' | 'cursor' | 'selection' | 'join' | 'leave';
    data: any;
  }>;
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
}

const CollaboratorSchema = new Schema<ICollaborator>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  email: { type: String, required: true },
  permission: { type: String, enum: ['owner', 'editor', 'viewer'], required: true },
  joinedAt: { type: Date, default: Date.now },
  cursorPosition: {
    line: { type: Number },
    column: { type: Number },
  },
  color: { type: String },
});

const CollaborationSessionSchema = new Schema<ICollaborationSession>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    language: { type: String, required: true, default: 'javascript' },
    code: { type: String, default: '' },
    collaborators: [CollaboratorSchema],
    isPublic: { type: Boolean, default: false },
    isRecording: { type: Boolean, default: false },
    recordingData: [
      {
        timestamp: { type: Date, default: Date.now },
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        action: { type: String, enum: ['edit', 'cursor', 'selection', 'join', 'leave'] },
        data: { type: Schema.Types.Mixed },
      },
    ],
    lastActivity: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
CollaborationSessionSchema.index({ ownerId: 1, createdAt: -1 });
CollaborationSessionSchema.index({ 'collaborators.userId': 1 });
CollaborationSessionSchema.index({ sessionId: 1 });

const CollaborationSession = mongoose.model<ICollaborationSession>(
  'CollaborationSession',
  CollaborationSessionSchema
);

export default CollaborationSession;







