import { Router, Request, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { OAuthAccount } from '../models/OAuthAccount';
import { getGmailAuthUrl, getGmailTokens } from '../services/gmailService';
import { scanGmailEmails } from '../services/scanService';
import { config } from '../config';

const router = Router();

router.get('/connect', (_req: Request, res: Response) => {
  const url = getGmailAuthUrl();
  res.redirect(url);
});

router.get('/callback', async (req: Request, res: Response) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      res.redirect(`${config.frontendUrl}/settings?gmail=error`);
      return;
    }

    const tokens = await getGmailTokens(code as string);

    res.redirect(`${config.frontendUrl}/settings?gmail=connected`);
  } catch (error) {
    console.error('Gmail callback error:', error);
    res.redirect(`${config.frontendUrl}/settings?gmail=error`);
  }
});

router.post('/store-token', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { accessToken, refreshToken, expiryDate, scope } = req.body;

    await OAuthAccount.findOneAndUpdate(
      { userId: req.userId, provider: 'gmail' },
      {
        userId: req.userId,
        provider: 'gmail',
        providerAccountId: 'gmail',
        accessToken,
        refreshToken,
        scope: scope || ['gmail.readonly'],
        tokenType: 'Bearer',
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      },
      { upsert: true, new: true }
    );

    const { User } = require('../models/User');
    await User.findByIdAndUpdate(req.userId, { emailScanEnabled: true });

    res.json({ message: 'Gmail connected successfully' });
  } catch (error) {
    console.error('Store token error:', error);
    res.status(500).json({ error: 'Failed to store Gmail token' });
  }
});

router.post('/scan', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const result = await scanGmailEmails(req.userId!);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Scan failed' });
  }
});

router.get('/status', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const account = await OAuthAccount.findOne({
      userId: req.userId,
      provider: 'gmail',
    });

    res.json({
      connected: !!account,
      email: account?.providerAccountId || null,
      connectedAt: account?.createdAt || null,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get Gmail status' });
  }
});

router.delete('/disconnect', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await OAuthAccount.findOneAndDelete({
      userId: req.userId,
      provider: 'gmail',
    });

    const { User } = require('../models/User');
    await User.findByIdAndUpdate(req.userId, { emailScanEnabled: false });

    res.json({ message: 'Gmail disconnected successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to disconnect Gmail' });
  }
});

export default router;
