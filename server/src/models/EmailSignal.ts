import mongoose, { Document, Schema } from 'mongoose';

export type SignalStatus = 'pending' | 'confirmed' | 'ignored' | 'edited';
export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface IEmailSignal extends Document {
  userId: mongoose.Types.ObjectId;
  scanId: mongoose.Types.ObjectId;
  subscriptionId?: mongoose.Types.ObjectId;
  emailId: string;
  emailSubject: string;
  emailSnippet: string;
  emailDate: Date;
  emailFrom: string;
  merchantName: string;
  merchantNormalized: string;
  amount?: number;
  currency: string;
  billingDate?: Date;
  trialEndDate?: Date;
  renewalDate?: Date;
  confidence: ConfidenceLevel;
  confidenceScore: number;
  matchedKeywords: string[];
  status: SignalStatus;
  userNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const emailSignalSchema = new Schema<IEmailSignal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scanId: {
      type: Schema.Types.ObjectId,
      ref: 'EmailScan',
      required: true,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    emailId: {
      type: String,
      required: true,
    },
    emailSubject: {
      type: String,
      required: true,
    },
    emailSnippet: {
      type: String,
      required: true,
    },
    emailDate: {
      type: Date,
      required: true,
    },
    emailFrom: String,
    merchantName: {
      type: String,
      required: true,
    },
    merchantNormalized: {
      type: String,
      required: true,
    },
    amount: Number,
    currency: {
      type: String,
      default: 'USD',
    },
    billingDate: Date,
    trialEndDate: Date,
    renewalDate: Date,
    confidence: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    confidenceScore: {
      type: Number,
      default: 0,
    },
    matchedKeywords: [String],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'ignored', 'edited'],
      default: 'pending',
    },
    userNotes: String,
  },
  { timestamps: true }
);

emailSignalSchema.index({ userId: 1, status: 1 });
emailSignalSchema.index({ emailId: 1, userId: 1 }, { unique: true });

export const EmailSignal = mongoose.model<IEmailSignal>('EmailSignal', emailSignalSchema);
