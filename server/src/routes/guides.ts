import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CancellationGuide } from '../models/CancellationGuide';

const router = Router();

const createGuideSchema = z.object({
  serviceName: z.string().min(1),
  cancellationUrl: z.string().optional(),
  cancellationInstructions: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard', 'very_hard']).default('medium'),
  category: z.string().default('Other'),
  requiresPhoneCall: z.boolean().default(false),
  requiresLiveChat: z.boolean().default(false),
  requiresEmail: z.boolean().default(false),
  canCancelOnline: z.boolean().default(true),
  gracePeriod: z.string().optional(),
  userNotes: z.string().optional(),
});

// Get all guides
router.get('/', async (_req: Request, res: Response) => {
  try {
    const { category, search } = _req.query;
    const filter: any = {};

    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { serviceName: { $regex: search, $options: 'i' } },
        { serviceNormalized: { $regex: search, $options: 'i' } },
      ];
    }

    const guides = await CancellationGuide.find(filter).sort({ serviceName: 1 });
    res.json({ guides });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch guides' });
  }
});

// Get single guide by service name
router.get('/:service', async (req: Request, res: Response) => {
  try {
    const guide = await CancellationGuide.findOne({
      serviceNormalized: req.params.service.toLowerCase().replace(/[^a-z0-9]/g, ''),
    });

    if (!guide) {
      res.status(404).json({ error: 'Guide not found for this service' });
      return;
    }

    res.json({ guide });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch guide' });
  }
});

// Create guide (admin/community)
router.post('/', requireAuth, validate(createGuideSchema), async (req: AuthRequest, res: Response) => {
  try {
    const data = req.body;
    const guide = await CancellationGuide.create({
      ...data,
      serviceNormalized: data.serviceName.toLowerCase().replace(/[^a-z0-9]/g, ''),
    });

    res.status(201).json({ guide });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(409).json({ error: 'Guide already exists for this service' });
      return;
    }
    res.status(500).json({ error: 'Failed to create guide' });
  }
});

export default router;
