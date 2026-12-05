# Mulaqaat — Fewer Matches. Real Coffee Dates.

[![CI](https://github.com/syedamansohrab/MULAQAAT/actions/workflows/ci.yml/badge.svg)](https://github.com/syedamansohrab/MULAQAAT/actions/workflows/ci.yml)

> **Live App:** https://mulaqaat-dun.vercel.app  
> **30-Second Evaluator Demo:** https://mulaqaat-dun.vercel.app/demo *(No sign-up required)*

<!-- Replace with a 60-second Loom link or embedded MP4 GIF -->
**[▶ Watch the 60-Second Walkthrough Video](YOUR_LOOM_LINK_HERE)**

Mulaqaat is a trust-first dating platform built for young Indian professionals. Instead of endless swiping and ghosting, it limits users to **three explained introductions a day** (7:00 PM IST), caps active conversations, enforces symmetric workplace privacy, and guides matches toward safe, public first meetings.

---

## Try It in 60 Seconds

1. Open **[mulaqaat-dun.vercel.app/demo](https://mulaqaat-dun.vercel.app/demo)** and click **Continue as Ananya**. *(Use **Reset Demo Data** anytime to start fresh.)*
2. **Instant Mutual Match:** Read *"Why we picked Rohit for you"* on `/today` and tap **I'm Interested** to trigger the mutual match modal.
3. **Safety Guard:** Open the chat and try sending a phone number (`9876543210`) or UPI ID to trigger the early-message guard.
4. **Anti-Ghosting Time-Travel:** Tap the **Sliders** icon in the chat header and jump `+49h` (`NUDGED`) → `+73h` (`RESTING`, freeing the slot) → **Revive once**.
5. **Coffee Date & Safety Link:** Tap **Plan a Coffee Date**, pick a Bengaluru Partner Café, accept a slot, and open the expiring **Trusted-Contact Safety Link** (`/s/[token]`).
6. **Admin Funnel:** Return to `/demo` → **Open Safety & Funnel View** to inspect the 8-stage north-star funnel and audit-logged moderation queue (`/admin`).

*(A floating 4-step **Demo Checklist** tracks your progress automatically inside the app.)*

---

## System Architecture & Key Engineering Decisions

### 1. Anti-Ghosting Conversation State Machine (`src/domain/lifecycle.ts`)
To prevent stalled chats and ghosting, free accounts are capped at **3 active conversation slots** (`6` on Mulaqaat Plus). Inactive chats transition deterministically:

```text
ACTIVE ──(48h idle)──▶ NUDGED ──(72h idle)──▶ RESTING (slot freed)
  │                                              │
  ├──(Accept coffee date)──▶ MEET_PLANNED        └──(1-tap Revive once)──▶ ACTIVE
  │                              │
  │                     (Post-meet check-in)
  │                              ▼
  │                             MET
  │
  └──(Kind Goodbye / Block)──▶ CLOSED_KIND / CLOSED_BLOCKED (slot freed)
```

### 2. Symmetric Privacy Shields (`src/domain/matching.ts`)
During onboarding (and in `/settings`), users can hide specific company or college email domains (e.g., `infosys.com`, `iitb.ac.in`). Filtering is enforced symmetrically at the query layer: if User A hides User B's domain or User B hides User A's domain, neither ever appears in the other's daily introductions.

### 3. Progressive Contact-Sharing Guard & Safety Links (`src/domain/scam-rules.ts`)
- **Early-Message Guard:** Phone numbers, URLs, and UPI IDs are blocked for the first 5 messages—and automatically unlock once 5 messages are exchanged or both users agree to a public coffee date (`MEET_PLANNED`).
- **Trusted-Contact Safety Link (`/s/[token]`):** Generates a public, no-login safety card meant for a friend or parent. Exposes only first names, avatar, public café, and meet time (zero chat history), auto-expires 2 hours after the scheduled meet, and includes a 1-tap `112` emergency call button.

### 4. Append-Only Analytics Funnel & Role-Guarded Moderation
- Core lifecycle transitions (`signup` → `onboarded` → `intro_viewed` → `interest_sent` → `mutual` → `first_reply` → `meet_planned` → `meet_reported`) write to an append-only `events` table powering the `/admin` conversion funnel and **Meet-through rate %**.
- `/admin` is protected via role middleware (`withRole("moderator")`), and every moderation resolution is recorded in `audit_logs`.

### 5. DPDP-Aligned Privacy Controls
Includes an 18+ age gate (rejects underage DOBs without storing PII), granular consent checkboxes, one-click JSON data export, global session revocation (`Log Out Everywhere`), and a 48-hour cancelable account deletion cooldown.

---

## Production Rigor & Testing

* **CI/CD & Verification (`.github/workflows/ci.yml`):** Every push runs ESLint, strict TypeScript (`tsc --noEmit`), **22 Vitest tests** (state-machine lifecycle, 2,000-member 14-day matching simulation, 60-message scam-rule eval, 18+ age gate), **PGlite** Postgres integration tests, and an automated **route-authorization audit** (`tests/security/routes-authz.spec.ts`).
* **Abuse & Security Controls:** Postgres-backed rate limiting (`src/lib/rate-limit.ts`) on `/api/auth/signup` and `/api/auth/login`, 5-attempt OTP lockout, `CRON_SECRET`-authenticated daily sweeps (`/api/cron/sweep`), and **HMAC-SHA256** webhook signature verification (`/api/billing/webhook`).
* **Observability:** Database-level health check (`/api/health` executing `SELECT 1` against Neon Postgres), monitored every 5 minutes via UptimeRobot.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React, TypeScript (strict) |
| Styling | Tailwind CSS (Warm Ivory-Blush & Editorial Serif Design System) |
| Database & ORM | PostgreSQL (Neon Serverless, pooled), Drizzle ORM |
| Testing | Vitest (Unit + PGlite Postgres Integration + Route Authz Audit) |
| Deployment & Monitoring | Vercel, GitHub Actions CI, UptimeRobot (5-min `/api/health` keep-alive) |

---

## Production Roadmap & Architectural Trade-offs

Built to run at **₹0** with zero cold-start traps while keeping a clear, documented path to 50,000+ MAU:

| Concern | Current Prototype Choice | Why (Trade-off) | Production Upgrade at Scale |
|---|---|---|---|
| **Real-time chat** | 3-second foreground polling (`/api/conversations/[id]/messages`) | Serverless-safe on Vercel Hobby; zero WebSocket host cost | Managed Pub/Sub (Ably/Pusher) or dedicated WebSocket gateway |
| **Rate limiting** | Postgres-backed `rate_limits` table (`src/lib/rate-limit.ts`) | Eliminates a separate Redis service at MVP scale | Upstash Redis sliding-window rate limiter at the edge |
| **Scheduled jobs** | Lazy evaluation on read + daily Vercel Cron (`/api/cron/sweep`) | State machine stays accurate even if cron runs late | Inngest / BullMQ worker queues for 7:00 PM IST batch drops |
| **Media & avatars** | Deterministic illustrated SVG avatars (`src/domain/avatars.ts`) | Eliminates EXIF/GPS leaks, NCII risk, and real-face demo data | S3 / Cloudflare R2 private buckets + signed URLs + `sharp` re-encoding |
| **Observability & email** | `/api/health` (`SELECT 1` DB check) + `Mailer` interface (`console` / `brevo`) | Swappable via interface without touching auth logic | Sentry error tracking + Resend / AWS SES verified sender |

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (.env)
# DATABASE_URL, SESSION_SECRET, CRON_SECRET, APP_URL, DEMO_MODE=true

# 3. Push migrations & seed demo data
npm run db:migrate
npm run db:seed

# 4. Run full verification & development server
npm run verify
npm run dev
```

## AI & Third-Party Disclosure
- Scaffolded and implemented with AI pair-programming; architecture, schema constraints, matching rules, lifecycle state machine, and trade-offs are documented in `docs/DECISIONS.md`.
- Illustrated SVG avatars (`src/domain/avatars.ts`) replace photo uploads in this prototype to eliminate EXIF/storage attack surface while keeping demo data free of real faces.
