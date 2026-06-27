import cron from 'node-cron';
import { Subscription } from '../models/Subscription';
import { Reminder } from '../models/Reminder';
import { Notification } from '../models/Notification';
import { User } from '../models/User';
import { addDays, differenceInDays, startOfDay } from 'date-fns';

export function startReminderCron(): void {
  // Run daily at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('[Reminder Cron] Checking for upcoming renewals and trial ends...');
    try {
      await generateReminders();
    } catch (error) {
      console.error('[Reminder Cron] Error:', error);
    }
  });

  console.log('[Reminder Cron] Scheduled daily at 8:00 AM');
}

export async function generateReminders(): Promise<void> {
  const today = startOfDay(new Date());

  // Find active/trial subscriptions
  const subscriptions = await Subscription.find({
    status: { $in: ['active', 'trial'] },
    reminderEnabled: true,
  });

  for (const sub of subscriptions) {
    const user = await User.findById(sub.userId);
    if (!user) continue;

    const reminderDays = user.notificationPreferences.reminderDaysBefore || [7, 3, 1];

    for (const daysBefore of reminderDays) {
      // Calculate reminder date for renewal
      const renewalDate = startOfDay(new Date(sub.nextChargeDate));
      const renewalRemindDate = addDays(renewalDate, -daysBefore);

      if (isSameDay(today, renewalRemindDate)) {
        await createReminderIfNotExists({
          userId: sub.userId.toString(),
          subscriptionId: sub._id.toString(),
          type: 'renewal',
          title: `Renewal approaching: ${sub.name}`,
          message: `${sub.name} will renew in ${daysBefore} day${daysBefore > 1 ? 's' : ''} for ${sub.currency} ${sub.amount}`,
          remindAt: today,
          notificationChannels: ['in_app'],
        });
      }

      // Calculate reminder date for trial end
      if (sub.trialEndDate) {
        const trialEnd = startOfDay(new Date(sub.trialEndDate));
        const trialRemindDate = addDays(trialEnd, -daysBefore);

        if (isSameDay(today, trialRemindDate)) {
          await createReminderIfNotExists({
            userId: sub.userId.toString(),
            subscriptionId: sub._id.toString(),
            type: 'trial_end',
            title: `Trial ending soon: ${sub.name}`,
            message: `Your ${sub.name} free trial ends in ${daysBefore} day${daysBefore > 1 ? 's' : ''}. Cancel to avoid charges.`,
            remindAt: today,
            notificationChannels: ['in_app'],
          });
        }
      }
    }
  }
}

interface ReminderInput {
  userId: string;
  subscriptionId: string;
  type: 'trial_end' | 'renewal' | 'custom';
  title: string;
  message: string;
  remindAt: Date;
  notificationChannels: string[];
}

async function createReminderIfNotExists(input: ReminderInput): Promise<void> {
  const existing = await Reminder.findOne({
    userId: input.userId,
    subscriptionId: input.subscriptionId,
    type: input.type,
    remindAt: {
      $gte: startOfDay(input.remindAt),
      $lte: addDays(startOfDay(input.remindAt), 1),
    },
  });

  if (existing) return; // Already have this reminder

  await Reminder.create(input);

  // Also create in-app notification
  await Notification.create({
    userId: input.userId,
    type: input.type === 'trial_end' ? 'trial_ending' : 'renewal',
    title: input.title,
    message: input.message,
    subscriptionId: input.subscriptionId,
    status: 'unread',
  });
}

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}
