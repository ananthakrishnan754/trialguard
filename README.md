# TrialGuard

Privacy-first subscription and free-trial tracking app. Monitor your subscriptions, never miss a cancellation deadline, and keep proof of cancellation — all without connecting a bank account or using AI.

## Features

- **Authentication** — Email/password and Google OAuth login
- **Email Scanning** — Connect Gmail (readonly) to detect billing emails via rule-based parsing
- **Candidate Review** — Review, confirm, edit, or ignore detected subscriptions
- **Dashboard** — Upcoming charges, trials ending soon, monthly/yearly spend, spending breakdown chart
- **Calendar View** — Monthly calendar of all charges and trial end dates, color-coded
- **Subscriptions** — Full CRUD, status tracking, cancel confirmation
- **Reminders** — Automatic reminders 7, 3, and 1 day before renewals/trial ends (cron + in-app)
- **Proof Vault** — Upload cancellation screenshots, confirmation emails, invoices as proof
- **Cancellation Guides** — Community database of how to cancel popular services
- **Data Export** — Export all data as JSON or CSV
- **Privacy First** — No bank connection, no AI, no tracking, Gmail is optional

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod, Lucide Icons, Recharts, date-fns |
| Backend | Node.js, Express, TypeScript, MongoDB + Mongoose, JWT, Google OAuth, Passport.js |
| Email | Gmail API (readonly), rule-based regex parsing (no AI) |
| Files | Multer for uploads |
| Scheduling | node-cron for reminders |
| Auth | JWT cookies, Google OAuth, separate Gmail readonly scope |

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 6+ (local or Atlas)
- Google Cloud Project with Gmail API enabled

### Installation

```bash
git clone https://github.com/ananthakrishnan754/trialguard.git
cd trialguard

# Install backend deps
cd server && npm install

# Install frontend deps
cd ../client && npm install

# Configure environment
cp server/.env.example server/.env
```

### Environment Variables

Edit `server/.env`:

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `SESSION_SECRET` | Session encryption secret |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GMAIL_CLIENT_ID` | Gmail API client ID |
| `GMAIL_CLIENT_SECRET` | Gmail API client secret |
| `TOKEN_ENCRYPTION_KEY` | 32-char key for encrypting OAuth tokens |

### Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project and enable **Gmail API**
3. Create OAuth 2.0 credentials (Web application)
4. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
   - `http://localhost:5000/api/gmail/callback`
5. Add authorized origins: `http://localhost:5173`
6. Use the same client credentials for both Google login and Gmail, or create separate ones

### Running

```bash
# Terminal 1: Start MongoDB (if local)
mongod

# Terminal 2: Start backend
cd server && npm run dev

# Terminal 3: Start frontend
cd client && npm run dev
```

Open **http://localhost:5173**

### Running Tests

```bash
cd server && npm test
```

## Project Structure

```
trialguard/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/              # Shared UI components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx      # Auth state management
│   │   ├── layouts/
│   │   │   └── AppLayout.tsx        # Sidebar + header + content
│   │   ├── lib/
│   │   │   ├── api.ts              # Axios instance
│   │   │   └── utils.ts            # Helpers (formatCurrency, formatDate, cn)
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx        # Main dashboard with stats + chart
│   │   │   ├── Calendar.tsx         # Monthly calendar view
│   │   │   ├── Subscriptions.tsx    # Subscription list + quick add
│   │   │   ├── SubscriptionDetail.tsx # Single subscription view
│   │   │   ├── Candidates.tsx       # Review detected subscriptions
│   │   │   ├── ProofVault.tsx       # Uploaded proof files
│   │   │   ├── CancellationGuides.tsx # Community cancellation DB
│   │   │   ├── Settings.tsx         # Account + preferences
│   │   │   ├── Login.tsx            # Sign in
│   │   │   ├── Register.tsx         # Sign up
│   │   │   ├── Onboarding.tsx       # First-time setup wizard
│   │   │   └── Privacy.tsx          # Privacy policy
│   │   ├── App.tsx                  # Router setup
│   │   └── main.tsx                 # Entry point
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── server/                          # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── index.ts            # Environment config
│   │   │   ├── database.ts         # MongoDB connection
│   │   │   └── passport.ts         # Google OAuth strategy
│   │   ├── middleware/
│   │   │   ├── auth.ts             # JWT verification middleware
│   │   │   └── validate.ts         # Zod validation middleware
│   │   ├── models/
│   │   │   ├── User.ts             # User with bcrypt
│   │   │   ├── OAuthAccount.ts     # Encrypted OAuth tokens
│   │   │   ├── Subscription.ts     # Subscription registry
│   │   │   ├── EmailScan.ts        # Scan history
│   │   │   ├── EmailSignal.ts      # Detected email candidates
│   │   │   ├── Reminder.ts         # Reminder records
│   │   │   ├── ProofFile.ts        # Uploaded proof files
│   │   │   ├── CancellationGuide.ts # Community guides
│   │   │   └── Notification.ts     # In-app notifications
│   │   ├── routes/
│   │   │   ├── auth.ts             # Register, login, logout, profile, Google OAuth
│   │   │   ├── gmail.ts            # Connect, scan, status, disconnect
│   │   │   ├── subscriptions.ts    # CRUD + cancel
│   │   │   ├── candidates.ts       # List, confirm, ignore, edit
│   │   │   ├── reminders.ts        # List, acknowledge, snooze
│   │   │   ├── proofFiles.ts       # Upload, list, delete (multer)
│   │   │   ├── guides.ts           # Search, list, create guides
│   │   │   └── settings.ts         # Export data, delete account
│   │   ├── services/
│   │   │   ├── emailParser.ts      # Rule-based email parsing (regex, no AI)
│   │   │   ├── gmailService.ts     # Gmail API client
│   │   │   ├── scanService.ts      # Scan orchestration
│   │   │   ├── reminderService.ts  # Daily cron for reminders
│   │   │   └── seedGuides.ts       # Seed cancellation guides
│   │   ├── utils/
│   │   │   ├── tokens.ts           # JWT generation
│   │   │   └── validation.ts       # Zod schemas
│   │   ├── __tests__/
│   │   │   ├── emailParser.test.ts # Parser unit tests
│   │   │   └── validation.test.ts  # Schema validation tests
│   │   └── index.ts                # Express app entry
│   ├── vitest.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── PRODUCT_RESEARCH.md              # UX research findings
├── LOOP_CONTRACT.md                  # Development contract
└── README.md
```

## API Overview

| Group | Endpoints |
|-------|-----------|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `GET /api/auth/google`, `GET /api/auth/google/callback`, `DELETE /api/auth/account` |
| **Gmail** | `GET /api/gmail/connect`, `GET /api/gmail/callback`, `POST /api/gmail/store-token`, `POST /api/gmail/scan`, `GET /api/gmail/status`, `DELETE /api/gmail/disconnect` |
| **Subscriptions** | `GET /api/subscriptions`, `POST /api/subscriptions`, `GET /api/subscriptions/:id`, `PATCH /api/subscriptions/:id`, `DELETE /api/subscriptions/:id`, `POST /api/subscriptions/:id/cancelled` |
| **Candidates** | `GET /api/candidates`, `POST /api/candidates/:id/confirm`, `POST /api/candidates/:id/ignore`, `PATCH /api/candidates/:id` |
| **Reminders** | `GET /api/reminders`, `PATCH /api/reminders/:id`, `POST /api/reminders/:id/snooze` |
| **Proof Files** | `POST /api/proof-files`, `GET /api/proof-files/:subscriptionId`, `DELETE /api/proof-files/:id` |
| **Cancellation Guides** | `GET /api/cancellation-guides`, `GET /api/cancellation-guides/:service`, `POST /api/cancellation-guides` |
| **Settings** | `GET /api/settings/export`, `GET /api/settings/export/csv`, `DELETE /api/settings/account` |

## Privacy

See [Privacy Policy](./client/src/pages/Privacy.tsx) page in the app.

## License

MIT
