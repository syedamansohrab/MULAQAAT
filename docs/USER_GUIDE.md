# Mulaqaat — Complete User & Walkthrough Guide

**Live URL:** `https://mulaqaat-dun.vercel.app`  
**30-Second Demo:** `https://mulaqaat-dun.vercel.app/demo`

This guide walks through every page, feature, and safety control in **Mulaqaat** so you can test the entire product end-to-end and rehearse your live demo.

---

## 1. Quick Start & Demo Controls (`/demo`)

Open **`/demo`** to try Mulaqaat in 30 seconds without signing up:

| Button | Who You Are | Best Used For |
|---|---|---|
| **Continue as Ananya** | Ananya, 26 (`eval.a@demo.invalid`) | Recommended — see today's 3 matches, an instant mutual with **Rohit**, and an active chat |
| **Continue as Rohit** | Rohit, 28 (`eval.b@demo.invalid`) | Open in a second browser/incognito window to test live two-way matching |
| **Open Safety & Funnel View →** | Moderator (`mod@demo.invalid`) | Utility bar below the hero cards — opens the Trust & Safety queue, audit log, and 8-stage visual funnel (`/admin`) |

### Reset Demo Data (1-Click)
- Click **Reset Demo Data** at the top right of `/demo` (available when `DEMO_MODE=true`).
- This wipes all modified demo state (completed chats, blocks, kind goodbyes, coffee dates), clears the local **Demo Checklist**, and re-seeds all 30 demo profiles in a couple of seconds.

### In-App Quick Help (`?` Icon)
- Tap the **`?`** icon in the top navigation bar on any authenticated screen (`/today`, `/chats`, `/plus`, `/settings`, `/admin`) to open the instant 4-question FAQ drawer (*Why 3 matches/day?*, *How to hide from coworkers?*, *Why phone numbers unlock after 5 messages?*, *How the Coffee Date safety link works?*).

*(All demo profiles and persona messages are labelled **(Demo)** and **Demo persona**.)*

---

## 2. Floating Demo Checklist (Inside `/today` & `/chats`)

At the top of `/today` and `/chats/[id]`, a 4-step **Demo Checklist** strip tracks your walkthrough automatically:
1. **1. Match with Rohit** — ticks off when **"It's mutual!"** triggers.
2. **2. Test Phone Guard** — ticks off when you test sending a phone number, link, or scam phrase in early chat.
3. **3. Try Time-Travel** — ticks off when you use the Time-Travel drawer inside chat.
4. **4. Plan a Coffee Date** — ticks off when you propose or accept a café date.

---

## 3. Fresh User Signup & Onboarding (Optional Path)

1. **Sign Up (`/signup`)**
   - Enter an email, a password (10+ characters), and your **Date of Birth**.
   - **18+ Age Gate:** Under-18 DOBs are rejected immediately (no account row or DOB is stored).
   - **Granular Consent:** Both checkboxes (Terms/Privacy and Profile/Matching processing) are required to continue.
   - **OTP Verification:** In `DEMO_MODE=true`, the 6-digit OTP is displayed on screen (`Demo mode OTP preview`). Entering a wrong code 5 times locks verification for 15 minutes.
2. **3-Step Onboarding (`/onboarding`)**
   - **Step 1 — Privacy Shields First:** Add any company or college email domains (e.g. `infosys.com`, `iitb.ac.in`) you want to hide from. Shields are **symmetric**: if A hides B's domain or B hides A's domain, neither ever sees the other.
   - **Step 2 — Profile & Intent:** First name only (last name is never stored/shown), age, gender & "interested in" (inclusive options), city, role, **Intent** (`Long-term`, `Serious dating`, `Getting to know people`, `Friends first` — enforced by the matching engine), 1 prompt answer, and an illustrated portrait avatar.
   - **Step 3 — 8 Values Cards:** Forced-choice statements (`Disagree / Neutral / Agree`) used to compute compatibility and explain *"Why we picked them for you"* without ever exposing raw answers.

---

## 4. Today's Three (`/today`)

- You receive at most **3 explained introductions per day** (7:00 PM IST drop).
- **Match 1 of 3 Stepper:** Switch calmly between `Match 1 of 3`, `Match 2 of 3`, and `Match 3 of 3`.
- **Two-Window Live Sync:** `/today` polls silently every 3 seconds so two-sided testing between Ananya and Rohit stays in sync automatically.
- **On each card:**
  - **Basics & Intent:** Circular portrait avatar with rose ring, first name, age, role, city, intent, and timeline.
  - **Why we picked [Name] for you:** Pastel-blush callout box listing 2–3 human-readable reasons from shared attributes.
  - **Stretch Pick Badge:** Indicates an exploration pick slightly outside your usual pattern.
  - **Tap any Prompt:** Opens a **"Say hello"** modal so you can reply to that specific prompt.
- **Actions:**
  - **I'm Interested:** Sends interest (with optional note). *Tap **I'm Interested** on **Rohit (Demo)** as Ananya — since Rohit already expressed interest, the **"It's mutual!"** modal opens showing both avatars side-by-side with a glowing heart.*
  - **Save for Later:** Saves the intro for later (max 2 saved at a time, expires in 7 days).
  - **Not for Me:** Completely private — the other person is never notified and won't reappear for 30 days.
- **7:00 PM IST Drop Countdown:** Once all 3 matches are reviewed, a warm empty state shows *"You're all caught up for today — your next 3 introductions arrive at 7:00 PM IST"* with a live `HHh MMm SSs` countdown.

---

## 5. Anti-Ghosting Conversations (`/chats` & `/chats/[id]`)

- **Active Slot Cap:** Free members can hold **3 active conversations** at a time (`X / 3 active slots` badge on `/chats`). `RESTING` and `CLOSED_*` chats do **not** consume a slot.
- **Real-Time Polling:** `/chats/[id]` polls every 3 seconds so messages and coffee-date invites appear live across two windows.
- **Transparent Safety Guard:**
  - Above the input (`Write a warm message...`), a reassuring notice reads: *"For your safety, phone numbers and links unlock after 5 messages (X left)—or as soon as you plan a coffee date."*
  - Sending a phone number (`9876543210`), URL, or UPI ID during the first 5 messages is **blocked** with a friendly explanation — **and automatically unlocks** after 5 messages or as soon as `MEET_PLANNED` is reached.
  - Mentioning money, crypto, or urgent off-platform moves triggers an inline **Safety Warning** requiring confirmation before sending.
- **Demo Persona Replies:** When chatting with any seeded `(Demo)` profile, sending a message triggers a `"typing..."` indicator followed by a labelled `[Demo persona]` reply, timestamps, and delivery checkmarks.
- **Demo Time-Travel (Anti-Ghosting Clock):**
  - Tap the **Sliders icon** in the chat header to open the collapsible Time-Travel drawer:
    - **`+49h (Nudge)`** → Moves the conversation to `NUDGED` with a gentle reminder banner.
    - **`+73h (Rest)`** → Moves the conversation to `RESTING`, freeing your active slot.
    - Tap **`Revive once`** → Restores the conversation to `ACTIVE` (allowed once per conversation).
    - **`Reset (Now)`** → Resets the demo clock offset back to `0`.
- **Kind Goodbye:** Tap **Kind Goodbye** in the chat header and pick one of 3 respectful closing templates. It sends the note, closes the chat (`CLOSED_KIND`), and frees your slot immediately.
- **Block & Report:**
  - **Flag icon** → Files a moderation report with recent message context.
  - **Shield-Alert icon** → Immediately and symmetrically blocks the user and closes the chat (`CLOSED_BLOCKED`).

---

## 6. Plan a Coffee Date & Safety Card

1. Inside any active chat, tap **Plan a Coffee Date** in the header.
2. Pick a Bengaluru Partner Café in one tap (*Third Wave Coffee*, *Blue Tokai*, *Matteo Coffea*, *Araku Coffee*) or enter a custom public venue, and pick **2 date/time slots**.
3. Click **Send Coffee Date Invite** → A confirmation toast appears and a cute **Coffee Date invitation ticket** renders inline in the chat.
4. Click **Accept This Time** on one of the slots → A confirmation toast appears, the conversation transitions to `MEET_PLANNED` (unlocking phone/link sharing), and a `meet_planned` event is logged.
5. Click **Trusted-Contact Safety Link** (`/s/[token]`) → Opens a **public, no-login** safety card designed for a parent or friend, showing only your first name, match's first name + avatar, public café, and meet time (zero chat content, auto-expires 2 hours after the meet, includes a `Call Emergency (112)` button).
6. Tap **Post-meet check-in** on the ticket → Submits private feedback (`feltSafe`, `wouldMeetAgain`, `matchedProfile`), transitions the chat to `MET`, and logs `meet_reported` for the north-star metric.

---

## 7. Mulaqaat Plus (`/plus`)

- **Free Tier:** Today's Three, 3 active slots, and all safety/coffee-date tools forever.
- **Mulaqaat Plus (₹149 / 30 days, tax-inclusive):** Unlocks **6 active conversation slots** with **no auto-renew** and no dark-pattern subscription traps.
- Clicking **Get 30-day pass (₹149)** in Demo Mode activates the 6-slot entitlement immediately.
- Includes a **Partner Cafés (Coming Soon)** card illustrating the B2B2C outcome-linked revenue model.

---

## 8. Settings & DPDP Privacy Controls (`/settings`)

- **Privacy Shields:** Add or remove hidden email domains anytime.
- **Pause Profile:** Toggle pause on/off to stop receiving new Today's Three introductions.
- **Export My Data (JSON):** Downloads a JSON bundle of your account, profile, consents, and privacy shields.
- **Log Out Everywhere:** Revokes all server-side sessions across devices.
- **Delete Account:** Schedules deletion with a 48-hour cancelable cooldown (and revokes active sessions).

---

## 9. Moderator Console & Visual Funnel (`/admin`)

Click **Open Safety & Funnel View →** from `/demo` to access `/admin` (protected by `withRole("moderator")`):
- **8-Stage Visual Funnel:** Horizontal progress bars (`signup` → `onboarded` → `intro_viewed` → `interest_sent` → `mutual` → `first_reply` → `meet_planned` → `meet_reported`) with step-to-step conversion percentages and the overall **Meet-through rate %**.
- **Moderation Queue:** View open reports and click **Resolve** or **Dismiss** (each action is recorded in `audit_logs`).

---

## 10. Legal, Safety & Grievance Pages (Footer Links)

- **`/legal/safety`** — Safety Center + Indian Cyber Crime Portal (`cybercrime.gov.in`) & Helpline (`1930`) + Emergency (`112`).
- **`/legal/privacy`** — Plain-language Privacy Notice (DPDP Act 2023 / Rules 2025 aligned prototype).
- **`/legal/terms`** — Terms & Community Guidelines.
- **`/grievance`** — Grievance Officer contact & report form (IT Rules 2021, 24h acknowledgment).
