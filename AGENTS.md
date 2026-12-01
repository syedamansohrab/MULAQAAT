# AGENTS.md — Mulaqaat

## What this is
A trust-first dating web app (PWA) for Indian young professionals. North-star: mutual conversations that become real meetings. Prototype for an eLitmus assignment, designed as if it would launch.
Docs (read ONLY the sections your task cites): docs/PLAN.md, docs/REQUIREMENTS.md (FR/NFR), docs/DECISIONS.md.

## Stack
Next.js App Router + TypeScript (strict), Tailwind + accessible UI primitives, Drizzle ORM + Postgres (Neon, pooled), Zod, Vitest.

## Layout
- src/domain/   pure logic (matching, lifecycle state machine, scam rules, age gate, avatars). NO I/O, NO imports from db/ or next/.
- src/db/       drizzle schema, migrations, seed, db client
- src/lib/      auth, authz, session, rate-limit, mailer, clock, events, demo-persona
- src/copy/en.ts  ALL user-facing text
- src/app/api/**  route handlers (thin: validate -> authorize -> call domain/db -> respond)
- src/app/(app)/**  authenticated UI;  src/app/(public)/** landing, demo, legal
- tests/        unit/, integration/, security/

## Commands
npm run dev | lint | typecheck | test | test:coverage | build | verify | db:generate | db:migrate | db:seed

## Non-negotiable rules
1. Domain logic is pure and test-first: no DB/Next imports in src/domain/.
2. Every route handler is wrapped in withAuth()/withRole() or explicitly listed in PUBLIC_ROUTES. Every query on user data is scoped by the authenticated user id.
3. Validate ALL input with Zod. Parameterised queries only (Drizzle). No string-built SQL.
4. Time comes from src/lib/clock.ts (never Date.now() in domain/lifecycle code) so demo time-travel and tests work.
5. Emit analytics events through track() for: signup, onboarded, intro_viewed, interest_sent, mutual, first_reply, meet_planned, meet_reported. Never put PII or message text in events or logs.
6. No secrets in code or chat. Never read/write .env*. Use .env.example.
7. Demo data is labelled "Demo". Demo-only features are gated by DEMO_MODE and must be inert otherwise.
