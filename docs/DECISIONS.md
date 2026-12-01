# Decision Log (ADR-lite)

| # | Decision | Alternatives considered | Why | Revisit if… |
|---|---|---|---|---|
| D-01 | Target relocated working engineers (25–30) | General 18–35; matrimony | Clear pain, eLitmus distribution | Pilot shows different dominant pain |
| D-02 | Today's Three (≤ 3 intros/day) | Infinite swipe; 1/day | Reduces overwhelm; enough choice | Users feel overly capped |
| D-03 | Enforced intent & timeline | Free-form bio only | Mismatched intent is a top frustration | Pool too thin in a city |
| D-04 | 3 active slots + FSM lifecycle | Unlimited chats; 24h expiry | Combats ghosting without rushed replies | Retention drops |
| D-05 | No images/links in first 5 messages | Allow with moderation | Lowers scam/harassment risk | Verified members + moderation scale |
| D-06 | No E2EE in v1 | E2EE | Scam-pattern guard & abuse reports require server-readable text | Client-side scanning matures |
| D-07 | Explainable scoring + MMR | ML / Elo ranking | Transparency, ethics, zero-data start | > 50k MAU with outcome data |
| D-08 | Next.js + Neon Postgres + polling | Separate backend; WebSockets | One deploy, serverless-safe, transaction locks | Concurrency > polling cost |
| D-09 | ₹149 30-day pass, no auto-renew | Auto-renew subscription | Complies with CCPA dark-pattern rules | Renewal friction hurts retention |
| D-10 | Illustrated SVG avatars in prototype | Photo uploads (FR-B6) | Avoids EXIF/NCII risk & real-face demo data | Moderation + signed storage ready |
