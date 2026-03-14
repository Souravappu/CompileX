import mongoose, { Document, Schema } from 'mongoose';

export interface ICodeExecution extends Document {
  userId: mongoose.Types.ObjectId;
  language: string;
  code: string;
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed: number;
  createdAt: Date;
}

const CodeExecutionSchema = new Schema<ICodeExecution>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    output: { type: String, default: '' },
    error: { type: String },
    executionTime: { type: Number, default: 0 },
    memoryUsed: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model<ICodeExecution>('CodeExecution', CodeExecutionSchema);

