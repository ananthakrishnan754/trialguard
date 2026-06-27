# TrialGuard — Product Research Document

> **Project**: Privacy-first subscription & free-trial tracking app
> **Date**: June 2026
> **Status**: Research complete — ready for design & implementation

---

## Table of Contents

1. [UX Patterns for Subscription Trackers](#1-ux-patterns-for-subscription-trackers)
2. [Personal Finance Dashboard UX](#2-personal-finance-dashboard-ux)
3. [Reminder / Calendar Apps UX](#3-reminder--calendar-apps-ux)
4. [Receipt / Invoice Management Apps](#4-receipt--invoice-management-apps)
5. [Privacy-First OAuth Onboarding](#5-privacy-first-oauth-onboarding)
6. [Claude-Inspired Warm Minimal UI](#6-claude-inspired-warm-minimal-ui)
7. [Reddit / Forum Pain Points](#7-reddit--forum-pain-points)
8. [Tech Stack Research](#8-tech-stack-research)

---

## 1. UX Patterns for Subscription Trackers

### Apps Analyzed
Bobby, Subby, TrackMySubs, Rocket Money (fka Truebill), LemSubs, SubTrack'd, SubPrivy, Meter, SavvySubs

### Key Findings

1. **The manual vs. automated tension is the category's core design problem.** Bobby (manual entry, on-device) is beloved for privacy but users fall off because they forget to add subscriptions. Rocket Money (bank-linked, auto-detect) catches everything but requires Plaid access that privacy-conscious users reject. The 2026 LemSubs tracker report found only 4 of 14 apps work without bank login. **TrialGuard's Gmail forwarding approach sits in the white space between these extremes** — partial automation without full bank access.

2. **Renewal countdown chips are the single most effective visual pattern.** Every successful tracker uses color-coded urgency tiers on renewal dates. The dominant convention: red (today/tomorrow), amber (≤7 days), muted yellow (≤30 days), green (>30 days). This pattern appears identically in Bobby, Subby, and TrackMySubs — it's table stakes.

3. **Monthly "burn rate" with yearly normalization is the primary metric.** All successful trackers surface a total monthly spend figure at the top of the dashboard. The industry standard approach normalizes yearly subscriptions to monthly cost ($120/yr → $10/mo) so users can compare apples-to-apples. Bobby, Subby, and the FloopFloop reference implementation all use this pattern.

4. **Free trials are a distinct subscription type that needs separate treatment.** Bobby allows setting a trial expiration date with a special countdown. TrackMySubs and Subby both have explicit "trial" flags with different reminder schedules (3-day, 1-day, same-day). Users want trial tracking to feel urgent and different from regular subscriptions.

5. **One-time purchase pricing outperforms subscription-for-a-tracker models.** Multiple Reddit threads explicitly mock the irony of paying a monthly subscription to track subscriptions. SubTrack'd's $5.99 one-time, Bobby's $1.99-2.99 unlock, and Meter's $2.99 are all well-reviewed. Subby's freemium (5 free, $9.99 one-time unlimited) also works. Monthly subscription models (Rocket Money, Monarch) generate complaints.

### What to Adopt for TrialGuard

- **Primary metric**: Monthly burn rate (normalized) as hero stat
- **Subscription cards**: Color-coded left-edge strip by category, right-edge countdown chip with urgency colors
- **Free trial flag**: Special visual treatment — pulsing or distinct color (not just a tag)
- **Renewal countdown**: Red (≤1 day), amber (≤7), muted (≤30), green (>30)
- **Reminder schedule**: Configurable per-subscription (1, 3, 7, 14, 30 days before)
- **Pricing**: One-time purchase or very cheap subscription (under $3/mo)

### What to Avoid

- Monthly subscription pricing for a tracker (irony penalty)
- Requiring bank login (key differentiator — don't compromise)
- Overloading with budgeting features (Rocket Money's problem — scope creep)
- Automatic detection without user confirmation (creates trust issues)

### Specific UX Patterns to Implement

```
┌──────────────────────────────────────────────────────┐
│  $42.50/mo                             $510/yr       │
│  ████████████████░░░░░░░░░░░░░░░░  8 subscriptions  │
├──────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────┐ │
│ │ Spotify Premium  ●  $9.99/mo    ▲ 12 days left  │ │
│ │ Entertainment                    next: Jul 10    │ │
│ └──────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Claude Pro  ●  $20/mo           🔥 1 day left   │ │
│ │ AI Services                      next: Jun 29    │ │
│ └──────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Figma Trial  ⏳  $0/mo          ⏰ 3 days left  │ │
│ │ Trial ending Jun 30 — cancel or $12/mo           │ │
│ └──────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

---

## 2. Personal Finance Dashboard UX

### Apps Analyzed
Mint (Intuit), YNAB, Copilot Money, Monarch Money, PocketGuard, Mercury, Ramp

### Key Findings

1. **Copilot Money's dark-canvas-with-bright-data approach is the gold standard for 2026.** The app won Apple Design Awards by treating financial data as "a design material." Its interface: near-black navy background (#000814), semantic bright colors for data (green for income, red-orange for spending, blue for interactive), and progressive disclosure — charts before transaction lists, tap-to-drill-down. The core insight: dark, quiet canvas reserves user attention for the data itself.

2. **Role-aware hierarchy beats visual sophistication every time.** The Masterly Fintech Dashboard Framework identifies four decisions that determine retention: Role (who is the user), Metric (the one number that answers their first question), Density (how much to show at once), Action (the primary next step). For TrialGuard, the primary user's first question is: "What is about to charge me, and when?" — making the upcoming-renewals list the hero element, not spending trends.

3. **Progressive disclosure is critical for data density.** Mint failed users by showing everything at once (budgets, transactions, trends, accounts, goals). Copilot succeeded by inverting the hierarchy: charts as primary interface, transaction details revealed on tap. YNAB's UX research found that financial jargon creates friction — they added inline "Explain this term" interactions. TrialGuard should surface the subscription list first, and bury analytics in a secondary view.

4. **Contextual cards and progress bars communicate financial state faster than numbers.** Copilot's dashboard uses cards with progress bars for spending categories. Monarch Money uses similar pattern. TrialGuard's burn rate should be visualized as a progress bar against a user-set monthly subscription budget, not just a number.

5. **Goal-oriented design converts better than reporting.** YNAB's zero-based budgeting created behavioral change, not just awareness. For TrialGuard, the "primary action" the dashboard drives should be "cancel a subscription you don't use" or "extend a trial you value" — not just "view your spending."

### What to Adopt for TrialGuard

- **Hero metric**: Monthly subscription burn rate (normalized), displayed large
- **Secondary metric**: Annual projection, shown smaller
- **Visualization**: Progress bar of spend vs. user-set budget cap
- **Category breakdown**: Simple horizontal bar showing % per category
- **Action prompt**: "You haven't used Netflix in 60 days — consider cancelling"
- **Progressive disclosure**: Subscription list → tap for details → full analytics

### What to Avoid

- Dense transaction grids on first load
- Financial jargon without explanations
- Multiple competing CTAs on the dashboard
- Requiring a budget setup before showing value

### Specific UX Pattern: The Subscription Budget Bar

```
  Monthly Burn: $42.50  ════════════════░░░░░  68%
  Budget:       $62.00           Used   Remaining

  Yearly Burn:  $510             ↑ 12% from last month
```

---

## 3. Reminder / Calendar Apps UX

### Apps Analyzed
Google Calendar, Apple Calendar, Todoist, TickTick

### Key Findings

1. **Agenda-layout (list by date) beats grid-calendar for task-oriented users.** Todoist's research found that users evaluating workload prefer an agenda-style list grouped by date over a month grid. The calendar grid excels at booking/scheduling (Google Calendar's strength), but for reminders and renewals, a chronological list with date headers is more scannable. TrialGuard should use a list-based "Upcoming Renewals" view, not a calendar grid.

2. **Color-coded events by category enable instant scanning.** Google Calendar's 24-color event palette and Apple's use of calendar-level colors both solve the same problem: users can identify event types at a glance without reading labels. TrialGuard should color subscription cards by category (Streaming = purple, AI = orange, Cloud = blue, etc.) with the color persisted as a left-edge visual anchor.

3. **The "days until" chip with urgency tiers is universally effective.** Todoist's deadline chip, Google Calendar's event badges, and subscription tracker countdown chips all converge on the same pattern: a compact badge showing remaining time, color-coded by urgency. This is the single most transferable pattern from calendar UX to TrialGuard.

4. **Future occurrences visibility is a power feature.** Todoist Pro allows seeing all future occurrences of recurring tasks. Most subscription trackers only show the next renewal. TrialGuard should allow users to expand a subscription to see the full year of upcoming charges — this builds trust and enables financial planning.

5. **Drag-to-reschedule is the most natural interaction for calendar tasks.** Todoist's drag-to-date pattern and Google Calendar's drag-to-time-block both prove that direct manipulation is superior to dropdown menus. TrialGuard should allow dragging a renewal to a new date (or to a "mark as paid" area).

### What to Adopt for TrialGuard

- **Upcoming Renewals**: Agenda-style list grouped by date, not a calendar grid
- **Countdown chips**: Compact badge on each subscription card showing days until renewal
- **Urgency tier colors**: Red (≤1 day), amber (≤7), muted (≤30), green (>30)
- **Future occurrences toggle**: "Show next 12 months" expandable view per subscription
- **Quick actions**: Swipe to mark as paid, long-press to snooze reminder

### What to Avoid

- Month-grid calendar as the primary view (too sparse for most users)
- Over-designed event cards with background images (Google Calendar — hurts scanability)
- Hidden future renewals (erodes trust)

### Specific UX Pattern: Upcoming Renewals List

```
 UPCOMING RENEWALS
 ─────────────────────────────────────────────────
 Today, Jun 28
 ┌────────────────────────────────────────────────┐
 │ Claude Pro  ●  $20/mo    🔴 TODAY   Cancel ❌ │
 └────────────────────────────────────────────────┘

 Tomorrow, Jun 29
 ┌────────────────────────────────────────────────┐
 │ Spotify  ●  $9.99/mo    🟡 1 day  Snooze ☕  │
 └────────────────────────────────────────────────┘

 Next 7 Days
 ┌────────────────────────────────────────────────┐
 │ iCloud+  ●  $2.99/mo    🟡 3 days             │
 │ Netflix  ●  $15.99/mo   🟡 5 days  Mark Paid ✓│
 └────────────────────────────────────────────────┘
```

---

## 4. Receipt / Invoice Management Apps

### Apps Analyzed
Expensify (SmartScan), Shoeboxed, Smart Receipts, ProofVault

### Key Findings

1. **OCR alone is insufficient — human verification or user confirmation is required.** Expensify's blog candidly admits "even the best OCR in the world only gets a receipt right around 85% of the time." They maintain a 24/7 human verification network and build vendor-specific parsers for frequently-seen receipts. For TrialGuard, the Gmail inbox parsing must include a confirmation step — never silently create subscriptions from parsed emails.

2. **The 3-step capture pattern is industry standard.** Expensify, Shoeboxed, and Smart Receipts all follow: (1) Capture/Forward — user sends the receipt, (2) Extract — OCR pulls merchant, date, amount, (3) Review — user confirms or corrects. TrialGuard's email forwarding flow should mirror this: forward → AI extracts → user confirms with one tap.

3. **Categorization rules reduce long-term friction.** Shoeboxed's "remember this vendor" pattern (after you categorize a receipt once, it auto-categorizes future receipts from the same vendor) is brilliant. TrialGuard should implement this: after the user confirms a subscription from Netflix, future Netflix emails auto-apply the same category and billing cycle.

4. **Attachment-as-proof is a trust-building feature, not just a storage one.** ProofVault's document anchoring approach (SHA-256 hash stored on blockchain) and Expensify's receipt-to-transaction matching both serve the same purpose: creating an audit trail. TrialGuard's "Proof Vault" should store the original forwarded email or receipt image as evidence the user can reference during disputes.

5. **Line-item extraction is overkill for subscription tracking.** Shoeboxed and Expensify both offer line-item extraction, but TrialGuard only needs 4 fields per subscription: service name, price, billing cycle, next renewal date. The parser should be narrowly scoped to subscription-related email patterns (welcome emails, renewal receipts, trial ending notices).

### What to Adopt for TrialGuard

- **3-step email flow**: Forward → AI Parse → User Confirm
- **Vendor learning**: After confirming a vendor once, auto-suggest settings on repeat
- **Confirmation step**: Never silently create subscriptions — always require user approval
- **Proof Vault**: Store original email/receipt as dispute evidence
- **Narrow parsing scope**: Only subscription-related email patterns (welcome, renewal, trial-ending, price-change)

### What to Avoid

- Full inbox access or scanning without explicit user action
- Creating subscriptions without user confirmation
- Over-engineered line-item parsing
- Storing full email content unnecessarily

### Specific UX Pattern: Email Confirmation Card

```
 ┌──────────────────────────────────────────────────┐
 │ 📩 New Subscription Detected                     │
 │                                                  │
 │ We found a subscription in your forwarded email: │
 │                                                  │
 │ Service:  Netflix Premium                        │
 │ Amount:   $15.99/mo                              │
 │ Next:     Jul 15, 2026                           │
 │ Source:   receipt@netflix.com → you@example.com  │
 │                                                  │
 │ ┌──────────┐  ┌──────────┐  ┌─────────────────┐ │
 │ │ Confirm  │  │ Edit ✏️  │  │ Not a sub 🗑️   │ │
 │ └──────────┘  └──────────┘  └─────────────────┘ │
 └──────────────────────────────────────────────────┘
```

---

## 5. Privacy-First OAuth Onboarding

### Apps Analyzed
Signal, Proton (Pass/Mail), Bitwarden, SubPrivy

### Key Findings

1. **Privacy-first apps front-load their privacy messaging before asking for permissions.** Signal's onboarding starts with "Take privacy with you. Be yourself in every message." before requesting contacts or notifications. Proton's copy: "Your data, your rules." Bitwarden emphasizes "Zero-knowledge encryption. Your data, your key." This pattern — state the privacy value proposition before asking for anything — is critical.

2. **SubPrivy's "Guard Dog" framing is the closest analog to TrialGuard.** SubPrivy's marketing: "No bank logins. No mailbox scanning. No credit card access. Ever." and "Other apps want your bank login and full inbox access just to track your Netflix bill. That's insane." This confrontational-but-factual comparison builds trust through contrast.

3. **Proton's step-by-step progressive disclosure is the right onboarding pattern.** They don't ask for everything at once: sign up → choose plan → set up account → explore. Each step has a clear header, a single action, and minimal form fields. The "Sign up with Google/Apple" button sits alongside "Create a Proton account" — giving privacy-conscious users a path that doesn't require a Google account.

4. **"Sign in with Apple" is the preferred OAuth for privacy apps.** It provides name + email with option to hide your real email (relay). Signal, Proton, and SubPrivy all support it. For TrialGuard, Sign in with Apple should be the primary auth method, with Google OAuth as secondary (requesting only `openid profile email` — no Gmail scope at auth time).

5. **Permission requests must include reasoned justification text.** Signal adds "So that messages can be sent to friends and notifications are turned on" to every permission request. Apple's App Store guidelines now require this. Each permission screen in TrialGuard should include: title, description of why, and a "not now" option.

### What to Adopt for TrialGuard

- **Onboarding flow**: Privacy value prop → Sign in with Apple/Google → Set up email forwarding → First subscription appears → Dashboard
- **Copy tone**: "Your subscriptions, your data. We never see your passwords, bank accounts, or full inbox."
- **Permissions**: Request Gmail scope only when user explicitly enables email forwarding, not at signup
- **Auth separation**: Login via Google OAuth with `openid profile email` only — Gmail scope is a separate, explicit step
- **Progressive disclosure**: Start with 3 subscriptions visible on free plan, prompt to upgrade by forwarding an email

### What to Avoid

- Requesting Gmail access at signup (feels like a bait-and-switch)
- Confusing privacy/security jargon without explanation
- Mandatory account creation for a tracking app
- Storing any data server-side without clear user consent

### Specific UX Pattern: Two-Step OAuth Onboarding

```
Step 1: Sign In (privacy-first)
┌─────────────────────────────────────────────┐
│  🔒 TrialGuard                              │
│  Your subscriptions. Your data.             │
│                                             │
│  ┌─────────────────────┐                    │
│  │   Sign in with Apple│ ← Primary option  │
│  └─────────────────────┘                    │
│  ┌─────────────────────┐                    │
│  │  G Sign in with    │ ← Secondary (just   │
│  │    Google          │   name+email, no    │
│  └─────────────────────┘   inbox access)   │
│                                             │
│  We never see your passwords or bank accts. │
└─────────────────────────────────────────────┘

Step 2: Grant Gmail scope (separate, optional)
┌─────────────────────────────────────────────┐
│  Want us to auto-detect subscriptions?      │
│                                             │
│  Grant read-only access to find             │
│  subscription emails. We never store your   │
│  full inbox, never send email, never delete.│
│                                             │
│  ┌──────────────────────┐  ┌──────────────┐│
│  │  🔗 Connect Gmail    │  │ Skip for now ││
│  │  (readonly)          │  │ (manual add) ││
│  └──────────────────────┘  └──────────────┘│
│                                             │
│  You can also forward emails manually from  │
│  any address. Privacy first, always.        │
└─────────────────────────────────────────────┘
```

---

## 6. Claude-Inspired Warm Minimal UI

### Design System Research
Anthropic's Claude interface, Anthropic marketing site, Claude design tokens (shadcn, DESIGN.md)

### Key Design Elements

1. **Warm cream canvas (#faf9f5) instead of pure white.** This is Anthropic's most distinctive choice. Cool grays and pure white backgrounds create a sterile, corporate feel. The cream tint reads as warm, editorial, and human. The entire neutral ramp is warm-toned — no cool grays anywhere.

2. **Single coral/terracotta accent (#cc785c / #C4673A / #d97757).** Used sparingly — CTAs, the brand asterisk mark, and full-bleed callout cards. Never tinted as body text. The rule: one accent per viewport. The terracotta achieves ~4.9:1 contrast against cream (WCAG AA) while remaining warm, not clinical.

3. **Serif display headlines paired with humanist sans body.** Claude uses Copernicus slab-serif (or Anthropic Serif) for display headings at weight 330-400, with negative letter-spacing (-1.5px). Body text is in humanist sans (Anthropic Sans, Styrene A, or Inter) at 400 weight. The serif-at-headline-weight gives authority; the sans-for-body ensures readability. Line-height 1.6-1.65 for body.

4. **Generous whitespace and editorial rhythm.** Section gaps reach 96px. Card padding is 32px. Max content width 680px for text-heavy pages, 1180px for app shells. The spaciousness communicates: "We are not trying to cram maximum features into minimum space. The core interaction is worth pausing for."

5. **Flat surfaces with typographic depth (no shadows).** Claude avoids drop shadows entirely. Depth comes from: surface color shifts (cream → slightly-darker cream), 1px hairline borders (#e6dfd8), and type weight contrast. Cards lift off the canvas via subtle color shift, not shadows.

6. **Dark navy surfaces (#181715) for product mockups and code areas.** Claude alternates between cream canvas for marketing/auth and dark navy for product interface. This creates a visual "mode switch" that signals: "you are now in the product."

### Color Palette for TrialGuard (Derived from Claude)

```css
/* TrialGuard — Warm Minimal Palette */
--canvas:       #faf9f5    /* Cream page background */
--surface:      #f5f0e8    /* Card background */
--surface-card: #ffffff    /* White for cards/inputs */
--surface-dark: #181715    /* Dark mode / footer */

--ink:          #141413    /* Near-black text */
--body:         #3d3d3a    /* Running text */
--muted:        #6c6a64    /* Secondary captions */
--muted-soft:   #8e8b82    /* Tertiary fine print */
--hairline:     #e6dfd8    /* 1px borders */

--primary:      #cc785c    /* Coral — CTAs, accent */
--primary-hover:#a9583e    /* Darker coral for hover */
--success:      #6b7a3d    /* Muted green — not bright */
--warning:      #c98a42    /* Amber — caution */
--danger:       #a53e2a    /* Muted red — urgent */

--radius:       0.5rem     /* 8px — slight rounding */
--space-unit:   8px        /* Base spacing unit */
```

### Typography for TrialGuard

```
Display:   Serif (Playfair Display, Georgia, or Iowan Old Style)
           Weight 400, -0.02em tracking, balance wrapping
           For: app name, hero stats, section headers

Body:      Humanist Sans (Inter, Source Sans, or System UI)
           Weight 400, line-height 1.6, measure 65-72 chars
           For: subscription names, descriptions, labels

UI/Labels: Same humanist sans, weight 500, uppercase, +2% tracking
           For: buttons, tabs, badge text

Numeric:   Tabular figures for subscription amounts (monospace alignment)
```

### What to Adopt for TrialGuard

- **Cream canvas** (#faf9f5) as the default page background — never pure white
- **Coral accent** (#cc785c) for primary CTAs only — one accent per viewport
- **Serif for display stats** — the monthly burn rate figure should be in serif at large size
- **Generous whitespace** — 32px card padding, 64px+ section gaps
- **Flat cards** with subtle color shift instead of shadows
- **Warm ink** (#141413) instead of pure black for text
- **Dark navy mode** (#181715) optional for the subscription list view

### What to Avoid

- Cool grays, blue-toned backgrounds, pure white page floors
- Drop shadows on cards (use surface color shifts instead)
- Neon gradients, glassmorphism, or futuristic effects
- Dense layouts with tight spacing

### Mood Words for Design Direction

> *Calm, earnest, tactile, deliberate, patient. Warm like a well-designed magazine spread with a craft espresso. Not tech-startup sterile, not luxury-brand cold.*

---

## 7. Reddit / Forum Pain Points

### Query 1: "forgot to cancel free trial reddit"

**Findings:**
- The dominant emotion is panic + self-blame. Users feel stupid for forgetting, then stressed about money. "I'm really stressed right now and could really use some clear advice."
- Many users can't afford the unexpected charge — trials lapse into $100-200 charges (Miro, Fubo, ChatGPT Plus) that cause overdrafts.
- Refund success stories exist but are inconsistent. Fubo has an automated refund line, Apple supports refund requests, but Peacock/Amazon refused refunds in multiple cases.
- A subset of users were blocked from cancelling (Duolingo, Amazon Prime) — the UI intentionally hides the cancel button.
- Users with ADHD mentioned tracking difficulties specifically.

**Takeaway for TrialGuard**: The trial-ending reminder is the highest-value notification. Make it feel urgent and undismissable. Include a one-tap "Cancel Now" deep link. Position TrialGuard as the safety net against "I thought I had more time."

### Query 2: "hard to cancel subscription reddit"

**Findings:**
- Amazon Prime was the most-cited offender for dark patterns (hidden cancel buttons, misleading "Nothing to manage" pages, recently sued for it).
- Dark patterns are well-documented: buttons labeled "Pause" instead of "Cancel," multi-step exit flows, "Are you sure?" loops.
- Users commonly advise: "use a virtual card like privacy.com" or "ask your bank to block the merchant."
- Tidal charged users after they cancelled; support claimed they couldn't see the charges.
- Spotify and Duolingo both appeared in multiple "charged after cancelling" threads.

**Takeaway for TrialGuard**: The proof vault feature (storing cancellation confirmation emails and receipts) directly addresses the "they say I never cancelled" problem. Include a "Cancel with evidence" workflow that saves the confirmation page as a PDF.

### Query 3: "subscription tracker app reddit"

**Findings:**
- Reddit users want: (a) privacy/no bank linking, (b) notifications before renewal, (c) one-time purchase pricing, (d) free trial tracking.
- Highly requested but missing: cross-platform sync, family sharing, calendar integration, "unused subscription" detection.
- Bobby is the most-recommended but users complain it hasn't been updated for modern iOS (widgets, Siri, etc.).
- SubTrack'd ("Bobby for modern iOS") and Meter are the newest entrants — both emphasize on-device privacy and one-time pricing.
- Multiple indie devs have built and posted their own trackers — the market is fragmented with no clear winner.
- The recurring complaint: "Most trackers are either too simple (no auto-detection) or too invasive (full bank access)."

**Takeaway for TrialGuard**: The market gap is "privacy-first with partial automation via email forwarding." No existing app does this well. The Gmail-forwarding approach is the wedge.

### Query 4: "unexpected subscription charge reddit"

**Findings:**
- Common pattern: user signed up for a free trial months/years ago, forgot, and has been paying silently for extended periods. One Crunchyroll user was double-charged for 5 years ($645).
- DoorDash charged a user $9.99/mo for 6 months without them knowing. They only noticed via a bank notification.
- Users often discover charges through bank alerts, not the service itself — implying services intentionally obscure billing.
- The emotional response is betrayal: "I never agreed to this!"
- Bank disputes work but risk account closure. Chargebacks are a last resort.

**Takeaway for TrialGuard**: "Hidden subscription detection" via Gmail scanning is a killer feature. The ability to surface subscriptions the user forgot about addresses the #1 pain point. Surface these with a "We found subscriptions you might have forgotten" section.

### Query 5: "free trial charged me reddit"

**Findings:**
- Language barriers compound the problem — users sign up for trials in English, don't understand the terms, and get charged.
- Peacock via Amazon was flagged for a dark pattern: "No Thanks" button actually subscribed and charged.
- "I didn't sign up for that term" is a recurring sentiment — users feel the terms were hidden.
- Micro-transactions ($1 authorization holds for trials) are confusing — users think they're being charged.
- The "90-day free trial" for trackers is ironically confusing (Subsavio offers 90-day trial to track trials).

**Takeaway for TrialGuard**: Trial terms should be displayed in plain language, not legalese. The onboarding flow should explicitly state: "TrialGuard will remind you before [Service] charges you $X on [Date]." Pre-trial clarity is a feature.

### Summary Table of Pain Points

| Pain Point | Frequency | Severity | TrialGuard Solution |
|---|---|---|---|
| Forgot to cancel trial | Very High | High (financial) | Aggressive countdown + one-tap cancel deep link |
| Hidden auto-renewal | High | Medium | Surface all subscriptions with renewal dates upfront |
| Charged after cancellation | Medium | High | Proof vault stores cancellation confirmation |
| Can't find cancel button | High | High | Deep-link to cancellation page + dark pattern warnings |
| Lost track of subscriptions | Very High | Medium | Gmail scanning finds forgotten subscriptions |
| Overwhelmed by charges | Medium | High | Monthly burn rate visualization + budget alerts |

---

## 8. Tech Stack Research

### 8.1 Gmail API Readonly Integration with Node.js

**Best Practices:**

1. **Use the `googleapis` npm package** (`@googleapis/gmail` v105+) for production. The quickstart at `developers.google.com/gmail/api/quickstart/nodejs` is the canonical reference. For a production app, use server-side OAuth with PKCE, not the local-auth pattern from the quickstart.

2. **Scope separation is critical for CASA compliance.** Google's Cloud Application Security Assessment (CASA) is required once the app exceeds 100 test users with restricted scopes. `gmail.readonly` is a restricted scope and requires a Tier 2 security assessment (~$500/year). Mitigation: start with manual email forwarding (no Gmail API) for the MVP, then add Gmail API as a Pro feature after CASA passes.

3. **Token refresh best practices**: Google invalidates refresh tokens after 6 months of inactivity. Implement a "token health check" cron job that makes a lightweight Gmail API call (e.g., `users.labels.list`) for each linked account at least once every 30 days to prevent inactivity-based expiry.

4. **Rate limiting**: Gmail API has a per-user rate limit of 250 quota units per second per user. Message operations cost 5-10 units each. For a subscription scanning app (checking for new subscription emails), a daily check of the last 10 messages is well within limits. Use exponential backoff for 429 responses.

5. **Incremental sync**: Use Google's history API (`users.history.list`) to get only changes since the last sync, rather than re-scanning the entire inbox. This reduces both latency and quota usage dramatically.

6. **Email parsing strategy**: Use Google's `users.messages.get` with `format: 'metadata'` and `metadataHeaders: ['From', 'Subject', 'Date']` to minimize data transfer. Only fetch full message bodies when parsing a potential subscription email. Never store raw email content — extract only the 4 needed fields (service, price, cycle, next date).

**Implementation Pattern:**

```typescript
// Scope — minimal, requested separately from login
const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];
const LOGIN_SCOPES = ['openid', 'profile', 'email'];

// Token storage — encrypted (see 8.3)
// Refresh — cron job that runs weekly for active tokens
// History sync — daily, only since last historyId
```

### 8.2 Google OAuth Scopes: Profile-Only vs Gmail Readonly

**Scope Reference:**

| Scope | URI | Sensitivity | CASA Required |
|---|---|---|---|
| OpenID Connect | `openid` | None | No |
| Profile | `https://www.googleapis.com/auth/userinfo.profile` | Non-sensitive | No |
| Email | `https://www.googleapis.com/auth/userinfo.email` | Non-sensitive | No |
| Gmail Readonly | `https://www.googleapis.com/auth/gmail.readonly` | Restricted | Yes (Tier 2) |
| Gmail Labels | `https://www.googleapis.com/auth/gmail.labels` | Non-sensitive | No |

**Strategy for TrialGuard:**

- **Phase 1 (MVP)**: Login via Google OAuth with ONLY `openid profile email`. No Gmail API. Subscriptions added manually or via manual email forwarding endpoint. Zero compliance burden.
- **Phase 2 (Gmail Integration)**: Add `gmail.readonly` as a separate, optional, post-login permission grant. User must explicitly enable "Auto-detect subscriptions" in settings → triggers new OAuth consent screen with `gmail.readonly`. This keeps the login flow simple and gives users control.
- **Important**: You cannot downgrade from restricted to non-restricted scopes in Google OAuth. Always request the minimum scope first. Adding `gmail.readonly` later via incremental authorization is the correct pattern.

**Code pattern for incremental auth:**

```typescript
// Step 1: Login only
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: ['openid', 'profile', 'email'],
  prompt: 'consent',
});

// Step 2: After login, when user enables Gmail sync:
const authUrlGmail = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: ['https://www.googleapis.com/auth/gmail.readonly'],
  prompt: 'consent',
  include_granted_scopes: true, // Important: preserves existing scopes
  login_hint: user.googleProfile.email,
});
```

### 8.3 Encrypting OAuth Tokens in MongoDB

**Recommended Approach: MongoDB Client-Side Field Level Encryption (CSFLE)**

Mongoose 8.15+ natively supports CSFLE and Queryable Encryption (QE). For OAuth tokens (access_token, refresh_token), use CSFLE with deterministic encryption — this allows querying by token while keeping the data ciphertext on disk.

**Schema design:**

```typescript
const oauthTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: String, enum: ['google', 'apple'], required: true },
  accessToken: {
    type: String,
    encrypt: {
      keyId: [process.env.ENCRYPTION_KEY_ID],
      algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic',
    },
  },
  refreshToken: {
    type: String,
    encrypt: {
      keyId: [process.env.ENCRYPTION_KEY_ID],
      algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic',
    },
  },
  scope: [String],
  expiryDate: { type: Date },
  tokenType: { type: String, default: 'Bearer' },
}, {
  encryptionType: 'csfle',
  collection: 'oauth_tokens',
});
```

**Key Management:**
- For production: Use a KMS (AWS KMS, GCP Cloud KMS, Azure Key Vault) — never store the master key in the application code or environment variables.
- For development: A local master key is acceptable, stored in an `.env` file (NOT committed).
- The key vault collection (`encryption.__keyVault`) stores data encryption keys (DEKs) encrypted by the master key.
- Rotate master keys quarterly — MongoDB supports key rotation without re-encrypting all data.

**Alternative (simpler) approach for early stages:**

```typescript
import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.TOKEN_ENCRYPTION_KEY!, 'hex');

function encrypt(text: string): { encrypted: string; iv: string; tag: string } {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return { encrypted, iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex') };
}

function decrypt(encrypted: string, iv: string, tag: string): string {
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(Buffer.from(tag, 'hex'));
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

**Security considerations:**
- Never log tokens, even encrypted. A log line containing encrypted+iv+tag is effectively plaintext.
- Set TTL indexes on OAuth tokens to auto-delete expired entries.
- Implement token rotation: when refreshing a token, delete the old encrypted record and store the new one.
- Rate-limit token decryption attempts to prevent brute force.
- Consider using MongoDB Atlas Encryption at Rest as a defense-in-depth layer.

### 8.4 node-cron Scheduling Patterns for Reminders

**Node-cron v4 (2026) — Modern API:**

```typescript
import { CronJob } from 'node-cron';

// Daily at 9 AM user's timezone — check for renewals in next N days
const reminderJob = new CronJob(
  '0 9 * * *',
  async () => {
    logger.info('Running daily reminder check');
    const upcomingRenewals = await getUpcomingRenewals({
      withinDays: 7,
    });
    for (const renewal of upcomingRenewals) {
      await sendReminder(renewal.userId, renewal.subscription);
    }
  },
  null, // onComplete
  false, // start (we'll start manually)
  'America/New_York' // timezone
);

reminderJob.start();
```

**Architecture patterns for production:**

| Pattern | Use Case | Complexity |
|---|---|---|
| Single-process cron | MVP, single instance | Low |
| Cron with overlap prevention (`noOverlap: true`) | Long-running jobs | Low |
| Distributed lock via Redis | Multi-instance production | Medium |
| BullMQ repeatable jobs | High-scale production with retries | Medium-High |

**Recommended approach for TrialGuard MVP:**

Use `node-cron` v4 with `noOverlap: true` and `timezone` set explicitly. Run reminders in a single dedicated process (set `IS_SCHEDULER=true` env var on one instance). For multi-instance production, add Redis-based distributed coordination.

**Cron job definitions:**

```typescript
// 1. Daily reminder check — 9 AM user's timezone
//    Checks subscriptions renewing in the next 1-7 days
'0 9 * * *'

// 2. Trial ending soon check — runs twice daily
//    Checks trials ending in 3 days, sends escalating reminders
'0 9,18 * * *'

// 3. Token health check — weekly
//    Makes lightweight Gmail API call to prevent token expiry
'0 10 * * 1'

// 4. Missed charge detection — daily
//    Checks if any subscriptions were supposed to renew yesterday
'0 8 * * *'

// 5. Email inbox scan — configurable per user (default: daily)
//    For users with Gmail API enabled
'0 11 * * *'
```

**Reminder escalation pattern (design):**

```
T-7 days: Push notification "Netflix renews in 7 days ($15.99)"
T-3 days: Push + email "Netflix renews in 3 days"
T-1 day:  Push + email "Netflix renews TOMORROW" + one-tap cancel link
T-0 days: Push "Netflix charged $15.99 today" + receipt saved to proof vault
```

**Important considerations:**
- Always store the user's preferred timezone (IANA identifier, e.g., `America/Chicago`) on the User model — never rely on server timezone.
- Implement a `lastRun` timestamp collection in MongoDB to track when each cron job last completed, so you can detect and alert on missed runs.
- For critical notifications (trial ending T-1), use a fallback channel (email + push + SMS for Pro users).
- Graceful shutdown: on `SIGTERM`, finish current job iterations before exiting.

### 8.5 Multer File Upload Patterns for Proof Vault

**Architecture: Presigned URLs (production) vs Disk Storage (development)**

**For production (no server-side file handling):**

```typescript
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuid } from 'uuid';

const s3 = new S3Client({ region: process.env.AWS_REGION });

export async function generateProofUploadUrl(userId: string, subscriptionId: string, fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  const allowedExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.heic', '.webp'];
  if (!allowedExtensions.includes(ext)) {
    throw new Error('Invalid file type');
  }

  const key = `proof-vault/${userId}/${subscriptionId}/${uuid()}${ext}`;

  const command = new PutObjectCommand({
    Bucket: process.env.PROOF_VAULT_BUCKET,
    Key: key,
    ContentType: getMimeType(ext),
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 }); // 15 min
  return { uploadUrl, key };
}

export async function generateProofDownloadUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: process.env.PROOF_VAULT_BUCKET,
    Key: key,
  });
  return getSignedUrl(s3, command, { expiresIn: 3600 }); // 1 hour
}
```

**For development / disk storage (with Multer):**

```typescript
import multer from 'multer';
import path from 'node:path';
import { v4 as uuid } from 'uuid';

const PROOF_VAULT_PATH = './uploads/proof-vault';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userDir = path.join(PROOF_VAULT_PATH, req.user!.id);
    fs.mkdirSync(userDir, { recursive: true });
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = `${uuid()}${ext}`;
    cb(null, safeName);
  },
});

export const uploadProof = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 5, // max 5 files per request
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/webp', 'image/heic',
      'application/pdf',
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PDF, PNG, JPG, WEBP, HEIC'));
    }
  },
});
```

**File upload security checklist:**
- Server-generated filenames only (UUIDs) — never trust user-supplied filenames
- MIME type allow-list at Multer level + magic byte validation post-upload
- File size limit at Multer, reverse proxy (NGINX), and S3 bucket policy levels
- Virus scanning for uploaded files (ClamAV on S3 event or Lambda)
- Short-lived presigned URLs (5-15 min for upload, 1 hour for download)
- S3 bucket with all public access blocked — signed URLs only
- User ID prefix in S3 key path for tenant isolation
- File type validation using magic bytes (not just content-type header)

**Magic byte validation (post-upload):**

```typescript
const MAGIC_BYTES: Record<string, Uint8Array> = {
  pdf: new Uint8Array([0x25, 0x50, 0x44, 0x46]),  // %PDF
  jpeg: new Uint8Array([0xFF, 0xD8, 0xFF]),
  png: new Uint8Array([0x89, 0x50, 0x4E, 0x47]),
};

async function validateMagicBytes(filePath: string): Promise<boolean> {
  const fd = fs.openSync(filePath, 'r');
  const buffer = new Uint8Array(4);
  fs.readSync(fd, buffer, 0, 4, 0);
  fs.closeSync(fd);

  return Object.values(MAGIC_BYTES).some((magic) =>
    magic.every((byte, i) => byte === buffer[i])
  );
}
```

**Proof Vault database schema:**

```typescript
const proofSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription' },
  fileKey: { type: String, required: true },         // S3 key
  originalName: { type: String },                     // Original filename (metadata only)
  mimeType: { type: String },
  fileSize: { type: Number },                         // Bytes
  sha256: { type: String },                           // For integrity verification
  source: {                                           // How this proof was captured
    type: String,
    enum: ['manual_upload', 'email_forward', 'auto_screenshot', 'cancellation_page'],
  },
  metadata: {
    serviceName: String,
    amount: Number,
    date: Date,
  },
}, { timestamps: true });

// Index for user's proof vault view
proofSchema.index({ userId: 1, createdAt: -1 });
// Index for deduplication
proofSchema.index({ sha256: 1, userId: 1 }, { unique: true });
```

---

## Appendix: Competitive Landscape Summary

| Feature | Bobby | Subby | Rocket Money | TrackMySubs | SubTrack'd | TrialGuard |
|---|---|---|---|---|---|---|
| Manual entry | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bank auto-detect | ❌ | ❌ | ✅ | Optional | ❌ | ❌ |
| Email auto-detect | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (forward) |
| Gmail API scan | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (opt-in) |
| Free trial tracking | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ (escalated) |
| Proof vault | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Privacy-first | ✅ | ✅ | ❌ | ⚠️ | ✅ | ✅ |
| On-device only | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ (cloud sync) |
| One-time price | $1.99 | $9.99 | ❌ (sub) | ❌ (sub) | $5.99 | TBD |
| Cancellation assist | ❌ | ❌ | ✅ | ❌ | ❌ | link + proofs |
| Cross-platform | ❌ (iOS) | Both | Both | Web | ❌ (iOS) | Web + PWA |
| Reminders | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (escalating) |

**Market gap identified**: No existing app combines (1) partial automation via email forwarding with (2) privacy-first architecture and (3) proof vault for dispute resolution. TrialGuard's competitive moat is the email-forwarding detection engine + the proof vault, with the Claude-inspired warm minimal UI as the differentiator.

---

*End of research document. This should be treated as a living document — update findings as the market evolves.*
