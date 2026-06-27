import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { ProofFile } from '../models/ProofFile';
import { Subscription } from '../models/Subscription';
import { config } from '../config';
import fs from 'fs';

// Ensure upload directory exists
const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

const router = Router();

// Upload proof file
router.post('/', requireAuth, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const { subscriptionId, category, notes } = req.body;

    // Verify subscription belongs to user
    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      userId: req.userId,
    });

    if (!subscription) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }

    const proofFile = await ProofFile.create({
      userId: req.userId,
      subscriptionId,
      originalName: req.file.originalname,
      storagePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      category: category || 'other',
      notes: notes || '',
    });

    // Link proof file to subscription
    await Subscription.findByIdAndUpdate(subscriptionId, {
      cancellationProofFileId: proofFile._id,
    });

    res.status(201).json({ proofFile });
  } catch (error: any) {
    if (error.message === 'Invalid file type') {
      res.status(400).json({ error: 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP, PDF' });
      return;
    }
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Get proof files for a subscription
router.get('/:subscriptionId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const files = await ProofFile.find({
      subscriptionId: req.params.subscriptionId,
      userId: req.userId,
    }).sort({ createdAt: -1 });

    res.json({ files });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch proof files' });
  }
});

// Delete proof file
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const file = await ProofFile.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!file) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    // Delete file from disk
    try {
      fs.unlinkSync(file.storagePath);
    } catch {
      // File might not exist on disk
    }

    await ProofFile.findByIdAndDelete(file._id);

    // Remove reference from subscription
    await Subscription.updateMany(
      { cancellationProofFileId: file._id },
      { $unset: { cancellationProofFileId: '' } }
    );

    res.json({ message: 'File deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

export default router;
