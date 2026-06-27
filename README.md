# TrialGuard

Privacy-first subscription and free-trial tracking app. Monitor your subscriptions, never miss a cancellation deadline, and keep proof of cancellation — all without connecting a bank account.

## Tech Stack

**Frontend:** React, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod, Lucide Icons, Recharts, date-fns

**Backend:** Node.js, Express, TypeScript, MongoDB + Mongoose, JWT, Google OAuth, Gmail API (readonly), Multer, node-cron, Nodemailer

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 6+
- Google Cloud Project with Gmail API enabled

### Setup

1. Clone the repo
   ```bash
   git clone https://github.com/ananthakrishnan754/trialguard.git
   cd trialguard
   ```

2. Install dependencies
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. Create environment files
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` with your credentials.

4. Start development
   ```bash
   # Terminal 1: Backend
   cd server && npm run dev

   # Terminal 2: Frontend
   cd client && npm run dev
   ```

5. Open http://localhost:5173

### Google OAuth Setup

1. Create a project at https://console.cloud.google.com
2. Enable Gmail API
3. Create OAuth 2.0 credentials (Web application)
4. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
   - `http://localhost:5000/api/gmail/callback`
5. Add authorized origins: `http://localhost:5173`

## Project Structure

```
trialguard/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Shared components
│   │   ├── contexts/       # React contexts
│   │   ├── layouts/        # Page layouts
│   │   ├── lib/            # Utilities
│   │   └── pages/          # Route pages
│   └── ...
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helpers
│   └── ...
├── PRODUCT_RESEARCH.md     # UX research findings
└── README.md
```

## Features

- Email/password and Google login
- Optional Gmail readonly connection for auto-detection
- Rule-based email scanning for subscriptions/trials
- User-confirmed candidate review flow
- Dashboard with upcoming charges and totals
- Calendar view of charges and trials
- Reminder system (email + in-app)
- Proof vault for cancellation records
- Cancellation guide database
- Privacy-first, no bank connection, no AI

## License

MIT
