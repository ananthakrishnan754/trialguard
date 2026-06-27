import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { Subscription } from '../models/Subscription';
import { EmailSignal } from '../models/EmailSignal';

const router = Router();

const createSubscriptionSchema = z.object({
  name: z.string().min(1),
  amount: z.number().min(0),
  currency: z.string().default('USD'),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly', 'quarterly', 'custom']).default('monthly'),
  billingCycleDays: z.number().optional(),
  nextChargeDate: z.string(),
  trialEndDate: z.string().optional(),
  cancellationUrl: z.string().optional(),
  status: z.enum(['active', 'trial', 'cancelled', 'expired']).default('active'),
  category: z.string().optional(),
  notes: z.string().optional(),
  source: z.enum(['gmail', 'manual', 'guide']).default('manual'),
});

const updateSubscriptionSchema = createSubscriptionSchema.partial();

router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { status, category, sort = 'nextChargeDate' } = req.query;

    const filter: any = { userId: req.userId };
    if (status) filter.status = status;
    if (category) filter.category = category;

    const subscriptions = await Subscription.find(filter)
      .sort({ [sort as string]: 1 })
      .populate('cancellationProofFileId');

    res.json({ subscriptions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscriptions' });
  }
});

router.post('/', requireAuth, validate(createSubscriptionSchema), async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await Subscription.create({
      ...req.body,
      userId: req.userId,
      merchantNormalized: req.body.name.toLowerCase().replace(/[^a-z0-9]/g, ''),
      nextChargeDate: new Date(req.body.nextChargeDate),
      trialEndDate: req.body.trialEndDate ? new Date(req.body.trialEndDate) : undefined,
    });

    res.status(201).json({ subscription });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

router.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('cancellationProofFileId');

    if (!subscription) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    res.json({ subscription });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

router.patch('/:id', requireAuth, validate(updateSubscriptionSchema), async (req: AuthRequest, res: Response) => {
  try {
    const updateData: any = { ...req.body };
    if (req.body.nextChargeDate) updateData.nextChargeDate = new Date(req.body.nextChargeDate);
    if (req.body.trialEndDate) updateData.trialEndDate = new Date(req.body.trialEndDate);

    const subscription = await Subscription.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updateData },
      { new: true }
    );

    if (!subscription) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    res.json({ subscription });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update subscription' });
  }
});

router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await Subscription.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!subscription) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    await EmailSignal.updateMany(
      { subscriptionId: req.params.id },
      { status: 'pending', subscriptionId: undefined }
    );

    res.json({ message: 'Subscription deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete subscription' });
  }
});

router.post('/:id/cancelled', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        $set: {
          status: 'cancelled',
          cancellationDate: new Date(),
          cancellationConfirmed: true,
        },
      },
      { new: true }
    );

    if (!subscription) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    res.json({ subscription });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

export default router;
