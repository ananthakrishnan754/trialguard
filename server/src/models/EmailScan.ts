import mongoose, { Document, Schema } from 'mongoose';

export interface IEmailScan extends Document {
  userId: mongoose.Types.ObjectId;
  status: 'running' | 'completed' | 'failed';
  query: string;
  totalEmailsProcessed: number;
  candidatesFound: number;
  startedAt: Date;
  completedAt?: Date;
  errorMessage?: string;
  createdAt: Date;
}

const emailScanSchema = new Schema<IEmailScan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['running', 'completed', 'failed'],
      default: 'running',
    },
    query: {
      type: String,
      required: true,
    },
    totalEmailsProcessed: {
      type: Number,
      default: 0,
    },
    candidatesFound: {
      type: Number,
      default: 0,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
    errorMessage: String,
  },
  { timestamps: true }
);

export const EmailScan = mongoose.model<IEmailScan>('EmailScan', emailScanSchema);
