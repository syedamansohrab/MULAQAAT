# Mulaqaat — Fewer matches. Real meetings.

A trust-first dating web app (PWA) for young Indian professionals. Built for the eLitmus "Reinvent the Dating App" assignment.

## Core Differentiators
1. **Today's Three** (`src/domain/matching.ts`): At most 3 explained introductions per day (7 PM IST drop), each with "why you two" reasons, MMR diversity re-ranking, and a stretch pick.
2. **Enforced Intent & Timeline**: Incompatible intents are never paired.
3. **Anti-Ghosting Conversation Lifecycle** (`src/domain/lifecycle.ts`): Pure state machine (`OPEN` → `ACTIVE` → `NUDGED` at 48h → `RESTING` at 72h, freeing the active slot → `CLOSED_KIND` / `CLOSED_EXPIRED`).
4. **Symmetric Privacy Shields**: Hide your profile from your company or college domain; neither party sees the other.
5. **Plan a First Meet & Safety** (`src/domain/scam-rules.ts`): Early-message link/phone/UPI blocking, scam-pattern guard, public-venue meet planner, expiring Trusted-Contact safety card (`/s/[token]`), and private post-meet check-in.

## Tech Stack
- **Framework**: Next.js 15 (App Router) + TypeScript (strict)
- **UI**: Tailwind CSS, custom accessible primitives (`src/components/ui/primitives.tsx`), `lucide-react`
- **Database**: PostgreSQL (Neon pooled) + Drizzle ORM + `drizzle-kit` migrations
- **Validation & Auth**: Zod, custom revocable server-side sessions (SHA-256 hashed tokens in DB, HttpOnly cookies), `bcryptjs`
- **Testing**: Vitest + `@electric-sql/pglite` (real Postgres SQL in integration tests)

## Local Setup
1. Copy `.env.example` to `.env` and set `DATABASE_URL` (Neon or local Postgres) and `SESSION_SECRET`.
2. Install dependencies: `npm install`
3. Run migrations: `npm run db:migrate`
4. Seed demo profiles & evaluator accounts: `npm run db:seed`
5. Start dev server: `npm run dev`
6. Run full verification: `npm run verify`

## Evaluator Demo Accounts (`/demo`, requires `DEMO_MODE=true`)
- **Evaluator A**: `eval.a@demo.invalid` (pre-seeded Today's Three + instant mutual + active chat)
- **Evaluator B**: `eval.b@demo.invalid` (counterpart for two-sided testing)
- **Moderator**: `mod@demo.invalid` (moderation queue + north-star funnel dashboard)

## Scope & Known Limitations
- **Illustrated Avatars** (`src/domain/avatars.ts`) replace photo uploads (FR-B6) in this prototype to eliminate EXIF/storage/moderation attack surface while keeping demo data free of real faces.
- **Mulaqaat Plus** (`₹149 / 30 days`, tax-inclusive, no auto-renew) uses a test-mode / demo checkout flow; Razorpay webhook HMAC verification is implemented in `/api/billing/webhook`.
- **AI & Third-Party Disclosure**: Scaffolded and implemented with AI pair-programming; architecture, schema constraints, matching rules, lifecycle state machine, and trade-offs are documented in `docs/DECISIONS.md`.
