import mongoose, { Document, Schema } from 'mongoose';

export type SubscriptionStatus = 'active' | 'trial' | 'cancelled' | 'expired' | 'ignored';
export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'quarterly' | 'custom';

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  emailSignalId?: mongoose.Types.ObjectId;
  name: string;
  merchantNormalized: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  billingCycleDays?: number;
  nextChargeDate: Date;
  trialEndDate?: Date;
  startDate: Date;
  cancellationDate?: Date;
  cancellationUrl?: string;
  cancellationConfirmed: boolean;
  cancellationProofFileId?: mongoose.Types.ObjectId;
  status: SubscriptionStatus;
  category?: string;
  notes?: string;
  reminderEnabled: boolean;
  source: 'gmail' | 'manual' | 'guide';
  sourceEmailId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    emailSignalId: {
      type: Schema.Types.ObjectId,
      ref: 'EmailSignal',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    merchantNormalized: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', 'weekly', 'quarterly', 'custom'],
      default: 'monthly',
    },
    billingCycleDays: Number,
    nextChargeDate: {
      type: Date,
      required: true,
    },
    trialEndDate: Date,
    startDate: {
      type: Date,
      default: Date.now,
    },
    cancellationDate: Date,
    cancellationUrl: String,
    cancellationConfirmed: {
      type: Boolean,
      default: false,
    },
    cancellationProofFileId: {
      type: Schema.Types.ObjectId,
      ref: 'ProofFile',
    },
    status: {
      type: String,
      enum: ['active', 'trial', 'cancelled', 'expired', 'ignored'],
      default: 'active',
    },
    category: String,
    notes: String,
    reminderEnabled: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ['gmail', 'manual', 'guide'],
      default: 'manual',
    },
    sourceEmailId: String,
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, status: 1 });
subscriptionSchema.index({ nextChargeDate: 1 });
subscriptionSchema.index({ trialEndDate: 1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);
