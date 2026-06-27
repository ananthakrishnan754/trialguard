import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { EmailSignal } from '../models/EmailSignal';
import { Subscription } from '../models/Subscription';

const router = Router();

const updateCandidateSchema = z.object({
  merchantName: z.string().optional(),
  amount: z.number().optional(),
  currency: z.string().optional(),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly', 'quarterly', 'custom']).optional(),
  trialEndDate: z.string().optional(),
  renewalDate: z.string().optional(),
  notes: z.string().optional(),
});

router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const filter: any = { userId: req.userId };
    if (status) filter.status = status;
    else filter.status = 'pending';

    const candidates = await EmailSignal.find(filter)
      .sort({ confidenceScore: -1, emailDate: -1 });

    res.json({ candidates });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

router.post('/:id/confirm', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const signal = await EmailSignal.findOne({
      _id: req.params.id,
      userId: req.userId,
      status: 'pending',
    });

    if (!signal) {
      res.status(404).json({ error: 'Candidate not found or already processed' });
      return;
    }

    const subscription = await Subscription.create({
      userId: req.userId,
      emailSignalId: signal._id,
      name: signal.merchantName,
      merchantNormalized: signal.merchantNormalized,
      amount: signal.amount || 0,
      currency: signal.currency,
      nextChargeDate: signal.renewalDate || signal.billingDate || new Date(),
      trialEndDate: signal.trialEndDate,
      status: signal.trialEndDate ? 'trial' : 'active',
      source: 'gmail',
      sourceEmailId: signal.emailId,
      billingCycle: 'monthly',
    });

    signal.status = 'confirmed';
    signal.subscriptionId = subscription._id;
    await signal.save();

    res.status(201).json({ subscription, signal });
  } catch (error) {
    res.status(500).json({ error: 'Failed to confirm candidate' });
  }
});

router.post('/:id/ignore', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const signal = await EmailSignal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status: 'ignored' },
      { new: true }
    );

    if (!signal) {
      res.status(404).json({ error: 'Candidate not found' });
      return;
    }

    res.json({ signal });
  } catch (error) {
    res.status(500).json({ error: 'Failed to ignore candidate' });
  }
});

router.patch('/:id', requireAuth, validate(updateCandidateSchema), async (req: AuthRequest, res: Response) => {
  try {
    const updateData: any = { ...req.body };
    if (req.body.trialEndDate) updateData.trialEndDate = new Date(req.body.trialEndDate);
    if (req.body.renewalDate) updateData.renewalDate = new Date(req.body.renewalDate);
    updateData.status = 'edited';

    const signal = await EmailSignal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updateData },
      { new: true }
    );

    if (!signal) {
      res.status(404).json({ error: 'Candidate not found' });
      return;
    }

    res.json({ signal });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});

export default router;
