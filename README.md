# Lifelight 12 — "A Dozen Years of Divine Grace" website

Static site (no build step). Open `index.html` in a browser, or upload the whole folder to Netlify, Vercel, Cloudflare Pages or any web host.

## Pages
- `index.html` — home: hero, about, programme (14, 15 July + Level 3 on 16 July), speakers, ministries, poster, venue map, FAQ, contact
- `register.html` — two-step registration with one QR pass for the group
  - Step 1: main person's details, up to 3 extra people added as "family member" or "another person" (name, gender, relation, optional phone, food), days, accommodation
  - Fee: ₹1,500 per person (`feePerPerson` in `config.js`); the total updates as people are added and shows on the pass
  - Step 2: Level 3 training on 16 July — pick who attends (Level 1 & 2 confirmation required), or skip

## What reaches the Google Sheet (one row per registration)
`id, registeredAt, name, phone, email, gender, city, wing, role, church, food, days, stay, notes, level3, level3Count, level3Participants, attendedLevel1and2, consent, participantCount, feePerPerson, totalAmount, vegCount, nonVegCount`, plus `member2_* … member4_*` (type, name, gender, relation, phone, food) for the extra people.

## Settings — `assets/js/config.js`
- `sheetUrl` — paste the Google Apps Script web app URL to save registrations to Google Sheets. **While empty, registrations are not saved anywhere** (the pass still shows).
- `registrationOpen` — set to `false` to close registration.

## Images — `assets/img/`
Taken from the `seminar` folder: the landscape and portrait posters, and the logos and speaker photos that were inside `Lifelight 12 Registration.html`.

## Sources
- Event details: `seminar/poster landscape.jpeg` and `seminar/Lifelight 12 Registration.html`
- Level 3 training (16 July, Breakthrough, Bangalore; Levels 1 & 2 required; no certificate): `Lifelight Family Seminar/PLAN.md`

## Still to confirm
- Rev. Blesson Vargis's bio (marked as a draft on the site)
- Exact address of Breakthrough, Bangalore (Level 3 venue)
- Whether Level 3 has its own fee (currently no extra charge)
- Whether young children pay the full ₹1,500
- How people pay (UPI ID / bank details are not on the site yet)
