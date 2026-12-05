# Mulaqaat — Complete User & Walkthrough Guide

**Live URL:** `https://mulaqaat-dun.vercel.app`  
**Demo Entry:** `https://mulaqaat-dun.vercel.app/demo`

This guide walks through every page, feature, and safety control in **Mulaqaat** so you can test the entire product end-to-end and rehearse your live demo.

---

## 1. Quick Start & Demo Controls (`/demo`)

Open **`/demo`** to enter without creating a new account:

| Account | Role | Best Used For |
|---|---|---|
| **Ananya (Evaluator A)** | Member (`eval.a@demo.invalid`) | Recommended — has pre-seeded **Today's Three**, an instant mutual with **Rohit (Demo)**, and an active chat with a Demo Persona |
| **Rohit (Evaluator B)** | Member (`eval.b@demo.invalid`) | Open in a second browser/incognito window to test real-time two-sided interactions |
| **Moderator** | Moderator (`mod@demo.invalid`) | Utility bar below the hero cards — opens the Trust & Safety queue, audit log, and visual funnel (`/admin`) |

### Reset Demo Data (1-Click)
- Click **Reset Demo Data** at the top right of `/demo` (available when `DEMO_MODE=true`).
- This wipes all modified demo state (completed chats, blocks, kind exits, meet plans) and re-seeds Ananya, Rohit, Moderator, and all 27 demo profiles back to a clean 3-minute walkthrough.

*(All demo profiles and persona messages are labelled **(Demo)** and **Demo persona**.)*

---

## 2. Fresh User Signup & Onboarding (Optional Path)

1. **Sign Up (`/signup`)**
   - Enter an email, a password (10+ characters), and your **Date of Birth**.
   - **18+ Age Gate:** Under-18 DOBs are rejected immediately (no account row or DOB is stored).
   - **Granular Consent:** Both checkboxes (Terms/Privacy and Profile/Matching processing) are required to continue.
   - **OTP Verification:** In `DEMO_MODE=true`, the 6-digit OTP is displayed on screen (`Demo mode OTP preview`). Entering a wrong code 5 times locks verification for 15 minutes.
2. **3-Step Onboarding (`/onboarding`)**
   - **Step 1 — Privacy Shields First:** Add any company or college email domains (e.g. `infosys.com`, `iitb.ac.in`) you want to hide from. Shields are **symmetric**: if A hides B's domain or B hides A's domain, neither ever sees the other.
   - **Step 2 — Profile & Intent:** First name only (last name is never stored/shown), age, gender & "interested in" (inclusive options), city, role, **Intent** (`Long-term`, `Serious dating`, `Getting to know people`, `Friends first` — enforced by the matching engine), 1 prompt answer, and an illustrated portrait avatar.
   - **Step 3 — 8 Values Cards:** Forced-choice statements (`Disagree / Neutral / Agree`) used to compute compatibility and explain *"Why you two"* without ever exposing raw answers.

---

## 3. Core Daily Experience: Today's Three (`/today`)

- You receive at most **3 explained introductions per day** (7:00 PM IST drop).
- **1-of-3 Stepper Tabs:** Switch calmly between `1 of 3`, `2 of 3`, and `3 of 3`.
- **Two-Window Live Sync:** `/today` polls silently every 3 seconds so two-sided testing between Ananya and Rohit stays in sync without manual refreshes.
- **On each card:**
  - **Basics & Intent:** Circular portrait avatar, first name, age, role, city, intent, and timeline.
  - **Why You Two:** 2–3 human-readable reasons derived from shared attributes.
  - **Stretch Pick Badge:** Indicates an exploration pick slightly outside your usual pattern.
  - **Tap any Prompt:** Opens a **"Reply with a note"** modal so you can send a specific, thoughtful opener.
- **Actions:**
  - **Interested:** Sends interest (with optional note). *Try tapping **Interested** on **Rohit (Demo)** as Ananya — since Rohit already expressed interest, the **"It's mutual!"** modal triggers with a glowing pulse.*
  - **Save:** Saves the intro for later (max 2 saved at a time, expires in 7 days).
  - **Not for me:** Completely private — the other person is never notified and won't reappear for 30 days.
- **7:00 PM IST Drop Countdown:** Once you act on all 3 daily introductions, a warm empty state displays a live `HHh MMm SSs` countdown to the next 7:00 PM IST drop.

---

## 4. Anti-Ghosting Conversations (`/chats` & `/chats/[id]`)

- **Active Slot Cap:** Free members can hold **3 active conversations** at a time (`X / 3 active slots` badge on `/chats`). `RESTING` and `CLOSED_*` chats do **not** consume a slot.
- **Real-Time Polling:** `/chats/[id]` polls every 3 seconds so messages and meet proposals appear live across two windows.
- **Transparent Contact-Sharing Guard:**
  - Above the message input, a live counter shows how many messages remain before phone numbers, URLs, and UPI IDs unlock (`Safety guard: X messages until phone/link sharing unlocks (or plan a meet)`).
  - Sending a phone number (`9876543210`), URL, or UPI ID during the first 5 messages is **blocked** with a friendly explanation — **and automatically unlocks** once 5 messages are sent or a First Meet is agreed (`MEET_PLANNED`).
  - Mentioning money, crypto, or urgent off-platform moves triggers an inline **Safety Warning** requiring confirmation before sending.
- **Demo Persona Replies:** When chatting with any seeded `(Demo)` profile, sending a message triggers a `"typing..."` indicator followed by a labelled `[Demo persona]` reply, timestamps, and delivery checkmarks.
- **Evaluator Time-Travel (Anti-Ghosting Clock):**
  - Tap the **Sliders icon** in the chat header to open the collapsible Time-Travel drawer:
    - **`+49h (Nudge)`** → Moves the conversation to `NUDGED` with a gentle reminder banner.
    - **`+73h (Rest)`** → Moves the conversation to `RESTING`, freeing your active slot.
    - Tap **`Revive once`** → Restores the conversation to `ACTIVE` (allowed once per conversation).
    - **`Reset (Now)`** → Resets the demo clock offset back to `0`.
- **Kind Exit:** Tap **Kind exit** in the chat header and pick one of 3 respectful closing templates. It sends the note, closes the chat (`CLOSED_KIND`), and frees your slot immediately.
- **Block & Report:**
  - **Flag icon** → Files a moderation report with recent message context.
  - **Shield-Alert icon** → Immediately and symmetrically blocks the user and closes the chat (`CLOSED_BLOCKED`).

---

## 5. Plan a First Meet & Safety Link

1. Inside any active chat, tap **Plan meet** in the header.
2. Use the **Quick-Pick Partner Café** chips (*Third Wave Coffee · Indiranagar*, *Blue Tokai · Koramangala*, *Matteo Coffea · Church St*, *Araku Coffee · Indiranagar*) or enter a custom public venue, and pick **2 date/time slots**.
3. Submit → A confirmation toast appears and an **inline First Meet card** renders inside the chat.
4. Click **Accept** on one of the slots → A confirmation toast appears, the conversation transitions to `MEET_PLANNED` (unlocking contact sharing), and a `meet_planned` event is logged.
5. Click **Trusted-Contact Safety Link** (`/s/[token]`) → Opens a **public, no-login** safety card showing only your first name, match's first name + avatar, public venue, and meet time (zero chat content, auto-expires 2 hours after the meet, includes a `Call Emergency (112)` button).
6. Tap **Post-meet check-in** on the inline card → Submits private feedback (`feltSafe`, `wouldMeetAgain`, `matchedProfile`), transitions the chat to `MET`, and logs `meet_reported` for the north-star metric.

---

## 6. Mulaqaat Plus (`/plus`)

- **Free Tier:** Today's Three, 3 active slots, and all safety/meet-planning tools forever.
- **Mulaqaat Plus (₹149 / 30 days, tax-inclusive):** Unlocks **6 active conversation slots** with **no auto-renew** and no dark-pattern subscription traps.
- Clicking **Get 30-day pass (₹149)** in Demo Mode activates the 6-slot entitlement immediately.
- Includes a **Partner Cafés (Coming Soon)** card illustrating the B2B2C outcome-linked revenue model.

---

## 7. Settings & DPDP Privacy Controls (`/settings`)

- **Privacy Shields:** Add or remove hidden email domains anytime.
- **Pause Profile:** Toggle pause on/off to stop receiving new Today's Three introductions.
- **Export My Data (JSON):** Downloads a JSON bundle of your account, profile, consents, and privacy shields.
- **Log Out Everywhere:** Revokes all server-side sessions across devices.
- **Delete Account:** Schedules deletion with a 48-hour cancelable cooldown (and revokes active sessions).

---

## 8. Moderator Console & Visual Funnel (`/admin`)

Sign in as **Moderator** from `/demo` to access `/admin` (protected by `withRole("moderator")`):
- **8-Stage Visual Funnel:** Horizontal progress bars (`signup` → `onboarded` → `intro_viewed` → `interest_sent` → `mutual` → `first_reply` → `meet_planned` → `meet_reported`) with step-to-step conversion percentages and the overall **Meet-through rate %**.
- **Moderation Queue:** View open reports and click **Resolve** or **Dismiss** (each action is recorded in `audit_logs`).

---

## 9. Legal, Safety & Grievance Pages (Footer Links)

- **`/legal/safety`** — Safety Center + Indian Cyber Crime Portal (`cybercrime.gov.in`) & Helpline (`1930`) + Emergency (`112`).
- **`/legal/privacy`** — Plain-language Privacy Notice (DPDP Act 2023 / Rules 2025 aligned prototype).
- **`/legal/terms`** — Terms & Community Guidelines.
- **`/grievance`** — Grievance Officer contact & report form (IT Rules 2021, 24h acknowledgment).
