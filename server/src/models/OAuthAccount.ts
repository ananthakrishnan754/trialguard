import mongoose, { Document, Schema } from 'mongoose';
import CryptoJS from 'crypto-js';
import { config } from '../config';

export interface IOAuthAccount extends Document {
  userId: mongoose.Types.ObjectId;
  provider: 'google' | 'gmail';
  providerAccountId: string;
  accessToken: string;
  refreshToken?: string;
  scope: string[];
  tokenType: string;
  expiryDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  getDecryptedAccessToken(): string;
  getDecryptedRefreshToken(): string | undefined;
}

const oauthAccountSchema = new Schema<IOAuthAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    provider: {
      type: String,
      enum: ['google', 'gmail'],
      required: true,
    },
    providerAccountId: {
      type: String,
      required: true,
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: String,
    scope: [String],
    tokenType: {
      type: String,
      default: 'Bearer',
    },
    expiryDate: Date,
  },
  { timestamps: true }
);

function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, config.tokenEncryptionKey).toString();
}

function decrypt(ciphertext: string): string {
  const bytes = CryptoJS.AES.decrypt(ciphertext, config.tokenEncryptionKey);
  return bytes.toString(CryptoJS.enc.Utf8);
}

oauthAccountSchema.pre('save', function (next) {
  if (this.isModified('accessToken')) {
    this.accessToken = encrypt(this.accessToken);
  }
  if (this.isModified('refreshToken') && this.refreshToken) {
    this.refreshToken = encrypt(this.refreshToken);
  }
  next();
});

oauthAccountSchema.methods.getDecryptedAccessToken = function (): string {
  return decrypt(this.accessToken);
};

oauthAccountSchema.methods.getDecryptedRefreshToken = function (): string | undefined {
  if (!this.refreshToken) return undefined;
  return decrypt(this.refreshToken);
};

export const OAuthAccount = mongoose.model<IOAuthAccount>('OAuthAccount', oauthAccountSchema);
