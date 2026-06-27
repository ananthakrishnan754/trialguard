import mongoose, { Document, Schema } from 'mongoose';

export type CancellationDifficulty = 'easy' | 'medium' | 'hard' | 'very_hard';

export interface ICancellationGuide extends Document {
  serviceName: string;
  serviceNormalized: string;
  cancellationUrl?: string;
  cancellationInstructions?: string;
  difficulty: CancellationDifficulty;
  category: string;
  requiresPhoneCall: boolean;
  requiresLiveChat: boolean;
  requiresEmail: boolean;
  canCancelOnline: boolean;
  gracePeriod?: string;
  userNotes?: string;
  lastVerifiedDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const cancellationGuideSchema = new Schema<ICancellationGuide>(
  {
    serviceName: {
      type: String,
      required: true,
    },
    serviceNormalized: {
      type: String,
      required: true,
      unique: true,
    },
    cancellationUrl: String,
    cancellationInstructions: String,
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'very_hard'],
      default: 'medium',
    },
    category: {
      type: String,
      default: 'Other',
    },
    requiresPhoneCall: {
      type: Boolean,
      default: false,
    },
    requiresLiveChat: {
      type: Boolean,
      default: false,
    },
    requiresEmail: {
      type: Boolean,
      default: false,
    },
    canCancelOnline: {
      type: Boolean,
      default: true,
    },
    gracePeriod: String,
    userNotes: String,
    lastVerifiedDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const CancellationGuide = mongoose.model<ICancellationGuide>(
  'CancellationGuide',
  cancellationGuideSchema
);
