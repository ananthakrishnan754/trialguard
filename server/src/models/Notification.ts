import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType = 'reminder' | 'trial_ending' | 'renewal' | 'scan_complete' | 'candidates_found' | 'system';
export type NotificationStatus = 'unread' | 'read' | 'dismissed';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  subscriptionId?: mongoose.Types.ObjectId;
  status: NotificationStatus;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['reminder', 'trial_ending', 'renewal', 'scan_complete', 'candidates_found', 'system'],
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
    link: String,
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    status: {
      type: String,
      enum: ['unread', 'read', 'dismissed'],
      default: 'unread',
    },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
