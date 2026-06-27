import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import rateLimit from 'express-rate-limit';
import passport from 'passport';
import cookieParser from 'cookie-parser';
import { config } from './config';
import { connectDatabase } from './config/database';
import { configurePassport } from './config/passport';
import authRoutes from './routes/auth';
import gmailRoutes from './routes/gmail';
import subscriptionRoutes from './routes/subscriptions';
import candidateRoutes from './routes/candidates';
import reminderRoutes from './routes/reminders';
import proofFileRoutes from './routes/proofFiles';
import guideRoutes from './routes/guides';
import settingsRoutes from './routes/settings';
import { startReminderCron } from './services/reminderService';
import { seedCancellationGuides } from './services/seedGuides';

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth', limiter);
app.use('/api/gmail/scan', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// Session
app.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: config.mongodbUri,
    collectionName: 'sessions',
  }),
  cookie: {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

// Passport
configurePassport();
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/gmail', gmailRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/proof-files', proofFileRoutes);
app.use('/api/cancellation-guides', guideRoutes);
app.use('/api/settings', settingsRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
async function start() {
  await connectDatabase();

  await seedCancellationGuides();
  startReminderCron();

  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start();

export default app;
