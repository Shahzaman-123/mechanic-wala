# MechanicWala — Verified mechanics, written estimate before work

Built from Hamza Farooqi's TikTok pitch (@creativesbyhamza, 5 Dec 2026, "PLEASE, Someone needs to build this!").
The video shows NO app — it is a 48-second talking-head pitch. This app is built FROM the pitch.

**The problem (his words):** taking your car to a mechanic feels like going to a doctor who never tells you what's wrong — he says the engine, suspension, gearbox and "probably your entire family" need replacing, and the bill feels like you bought a new car instead of repairing it.

**The insight:** "The problem of the car comes later; first comes the problem of trusting the mechanic." Trust is the product.

**The app:** find VERIFIED mechanics, rated like Uber/inDrive drivers, report the problem WITH A VIDEO of the noise, choose a home visit or workshop visit, and get a WRITTEN itemised estimate BEFORE any work. No approval, no work. Every bill is compared to its estimate. Money comes from booking fee + commission + service offers.

## Modules (12)

1. Dashboard — verified mechanics, jobs today, avg rating, revenue (booking fees + commission), open disputes
2. Find a Mechanic — search by service + area/city, verified badge, stars, jobs done, visit fee
3. Mechanic Profile — verification status, rating breakdown, reviews, services + prices
4. Report a Problem — car, category, description, VIDEO upload of the noise, urgency
5. Booking — home/workshop visit, date/time slot, CNIC at booking, Rs 200 fee up front, calendar conflict check, cancel + reschedule
6. Estimate Before Work — mechanic sends an itemised estimate; owner approves/rejects; bill-vs-estimate proof
7. Job Tracking — Requested → Estimate sent → Approved → En route → Work started → Done → Paid, WhatsApp-style updates
8. Ratings & Reviews — Uber-style 1–5 stars after completion; mechanic rating updates
9. Payments & Bills — cash/online/JazzCash/Easypaisa, itemised bill, variance flag, print bill, HTML-table export
10. Service Offers — fixed-price packages (price = pre-approved estimate), buy, admin CRUD
11. Mechanic Onboarding — register with CNIC + workshop, admin verifies → ✓ badge
12. Admin, Disputes & Settings — resolve bill disputes, Groq key, role switcher, reset demo

## Demo data (all invented — the video has no demo data)

- Launch city: Multan (also Lahore, Karachi). Demo "today": Thursday 10 December 2026.
- 5 mechanics: Ustaad Rafiq Ahmed 4.8★ (214 jobs), Bilal Hussain 4.6★ (167), Chaudhry Aslam 4.9★ (301), Naveed Akhtar 4.3★ (89), Imran Sheikh 4.7★ (142, verification pending).
- Trust proof jobs: MW-1041 — estimate Rs 9,500 = bill Rs 9,500 (variance 0). MW-1038 — Rs 6,000 = Rs 6,000. MW-1029 — estimate Rs 12,000, bill Rs 15,500, DISPUTED (gearbox oil added without approval).
- Revenue this month: 47 jobs → booking fees 47 × Rs 200 = Rs 9,400 + commission 10% of Rs 213,000 = Rs 21,300 → **Rs 30,700**. All numbers reconcile from the job list; see `node scripts/verify.mjs`.

## Run it

```
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # serve the production build
node scripts/verify.mjs   # data-layer checks — all must pass
```

Deploy the built app to Cloudflare Workers (static assets) with `deploy-cloudflare.py` — worker name `mechanic-wala`.

## Security note (vibe-coder rules)

- **Where data is stored:** browser localStorage only, key prefix `mechanicwala:`. No server, no database, no account. Clearing the browser clears the data.
- **Auth / authorisation:** there is no server login. Roles (Customer / Mechanic / Admin) are a demo switcher in the header that changes which actions each screen shows. This is a single-browser demo, NOT a production multi-user system — real auth (accounts + server-side role checks) is a separate build.
- **API keys:** the Groq key is entered by the user in Admin → Settings and kept in localStorage only. It is never in code, never in git. Groq calls go straight from the browser to api.groq.com (model `openai/gpt-oss-120b`); without a key the offline template engine drafts everything.
- **No secrets in source:** `scripts/verify.mjs` scans the source for key patterns on every run.
- **Input safety:** all user text is rendered as React text (no `dangerouslySetInnerHTML` anywhere); exports escape HTML.
- **Scale:** localStorage demo — fine for one user / one browser. For 1,000–10,000 users this needs a real backend (auth, database, server-side estimates/bills, audit log) — the data model in `src/lib/engine.js` maps 1:1 to that backend.
- **Backups / recovery:** no server data to back up; the demo can be reset from Settings. Export bills as HTML tables for records.
