import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { User } from '../models/User';
import { Subscription } from '../models/Subscription';
import { Reminder } from '../models/Reminder';
import { ProofFile } from '../models/ProofFile';
import { EmailSignal } from '../models/EmailSignal';
import { EmailScan } from '../models/EmailScan';
import { OAuthAccount } from '../models/OAuthAccount';
import { Notification } from '../models/Notification';
import fs from 'fs';

const router = Router();

// Export user data as JSON
router.get('/export', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    const [user, subscriptions, reminders, proofFiles, signals, scans, oauthAccounts, notifications] = await Promise.all([
      User.findById(userId).lean(),
      Subscription.find({ userId }).lean(),
      Reminder.find({ userId }).lean(),
      ProofFile.find({ userId }).lean(),
      EmailSignal.find({ userId }).lean(),
      EmailScan.find({ userId }).lean(),
      OAuthAccount.find({ userId }).select('-accessToken -refreshToken').lean(),
      Notification.find({ userId }).lean(),
    ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      user: {
        ...user,
        password: undefined,
      },
      subscriptions,
      reminders,
      proofFiles,
      emailSignals: signals,
      emailScans: scans,
      oauthAccounts,
      notifications,
    };

    res.json(exportData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export data' });
  }
});

// Export data as CSV (simplified - just subscriptions)
router.get('/export/csv', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.userId }).lean();

    const headers = 'name,amount,currency,billingCycle,nextChargeDate,status,source\n';
    const rows = subscriptions.map((s) =>
      `"${s.name}",${s.amount},"${s.currency}","${s.billingCycle}","${s.nextChargeDate}","${s.status}","${s.source}"`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=trialguard-subscriptions.csv');
    res.send(headers + rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export CSV' });
  }
});

// Delete account and all data
router.delete('/account', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    // Delete all user data
    await Promise.all([
      User.findByIdAndDelete(userId),
      Subscription.deleteMany({ userId }),
      Reminder.deleteMany({ userId }),
      ProofFile.deleteMany({ userId }),
      EmailSignal.deleteMany({ userId }),
      EmailScan.deleteMany({ userId }),
      OAuthAccount.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
    ]);

    // Delete proof files from disk
    const proofFiles = await ProofFile.find({ userId }).lean();
    for (const file of proofFiles) {
      try {
        fs.unlinkSync(file.storagePath);
      } catch { /* file may not exist */ }
    }

    res.clearCookie('token');
    res.json({ message: 'Account and all data permanently deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

export default router;
