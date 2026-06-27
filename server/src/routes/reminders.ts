import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { Reminder } from '../models/Reminder';

const router = Router();

// Get all reminders for user
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const filter: any = { userId: req.userId };
    if (status) filter.status = status;

    const reminders = await Reminder.find(filter)
      .sort({ remindAt: 1 })
      .populate('subscriptionId', 'name amount currency');

    res.json({ reminders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// Update reminder (acknowledge)
router.patch('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        $set: {
          status: 'acknowledged',
          acknowledgedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!reminder) {
      res.status(404).json({ error: 'Reminder not found' });
      return;
    }

    res.json({ reminder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update reminder' });
  }
});

// Snooze reminder
router.post('/:id/snooze', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { until } = req.body;
    const snoozedUntil = until ? new Date(until) : new Date(Date.now() + 24 * 60 * 60 * 1000);

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        $set: {
          status: 'snoozed',
          snoozedUntil,
        },
      },
      { new: true }
    );

    if (!reminder) {
      res.status(404).json({ error: 'Reminder not found' });
      return;
    }

    res.json({ reminder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to snooze reminder' });
  }
});

export default router;
