import mongoose, { Document, Schema } from 'mongoose';

export interface IProofFile extends Document {
  userId: mongoose.Types.ObjectId;
  subscriptionId: mongoose.Types.ObjectId;
  originalName: string;
  storagePath: string;
  mimeType: string;
  size: number;
  category: 'cancellation_screenshot' | 'confirmation_email' | 'invoice' | 'receipt' | 'other';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const proofFileSchema = new Schema<IProofFile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Subscription',
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ['cancellation_screenshot', 'confirmation_email', 'invoice', 'receipt', 'other'],
      default: 'other',
    },
    notes: String,
  },
  { timestamps: true }
);

export const ProofFile = mongoose.model<IProofFile>('ProofFile', proofFileSchema);
