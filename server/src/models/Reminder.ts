import mongoose, { Document, Schema } from 'mongoose';

export type ReminderStatus = 'pending' | 'sent' | 'acknowledged' | 'snoozed';
export type ReminderType = 'trial_end' | 'renewal' | 'custom';

export interface IReminder extends Document {
  userId: mongoose.Types.ObjectId;
  subscriptionId: mongoose.Types.ObjectId;
  type: ReminderType;
  title: string;
  message: string;
  remindAt: Date;
  status: ReminderStatus;
  notificationChannels: ('email' | 'in_app')[];
  snoozedUntil?: Date;
  acknowledgedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reminderSchema = new Schema<IReminder>(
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
    type: {
      type: String,
      enum: ['trial_end', 'renewal', 'custom'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    remindAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'sent', 'acknowledged', 'snoozed'],
      default: 'pending',
    },
    notificationChannels: {
      type: [String],
      default: ['in_app'],
    },
    snoozedUntil: Date,
    acknowledgedAt: Date,
  },
  { timestamps: true }
);

reminderSchema.index({ userId: 1, status: 1, remindAt: 1 });

export const Reminder = mongoose.model<IReminder>('Reminder', reminderSchema);
