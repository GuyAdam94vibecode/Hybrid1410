# Build briefs

These are phased briefs for the Netlify agent or Claude Code. Each one assumes the previous phases are done. Give the agent this repository, `docs/SPEC.md` and the prototype as the reference for screens and copy.

For every phase:

- Keep `prototype/index.html` as the visual reference. Match its layout, colours (black, off-white and mint #74d3c1), typography (Anton and Archivo) and plain-language copy.
- Use ZAR in integer cents and the Africa/Johannesburg time zone.
- Put secrets in environment variables only (see `.env.example`).
- Verify every webhook signature.
- Write manual actions to the audit log.
- Add tests for business rules (booking limits, waitlists, invoice status changes).

## Phase 0: Launch waitlist (build first)

```
Build the Hybrid 1410 launch waitlist so the pre-launch campaign can start. Match the /join page in prototype/index.html.
1. Public page /join: opening day, facility highlights, founding offer (from settings), FAQ, and the sign-up form (name, email, mobile, interest, preferred training times, Hyrox experience, how they heard, referral code from ?ref=). Marketing consent required; WhatsApp consent optional and separate. Capture ?utm_source= as the source.
2. After sign-up: show their position, their personal referral link (?ref=CODE) and a WhatsApp share button; send a confirmation email. Duplicate emails show their existing position.
3. Position = sign-up order, moved up N places (setting, default 3) per friend who signs up with their code.
4. Organiser page (owner and manager): totals, sign-ups per week, sources, preferred training times, interest, top referrers, tracked links per channel with a QR code for flyers, founding offer settings, and the ordered list with search, invite the next N, resend, mark declined, add as member, CSV export.
5. Founding invites by email (and WhatsApp once phase 4 is live) with a 7-day claim link that opens member sign-up with the founding price applied.
6. Store everything in the waitlist table in db/schema.ts.
```

## Phase 1: Foundations

```
Set up the Hybrid 1410 app on Netlify with Postgres and Drizzle ORM, starting from db/schema.ts.
1. Roles: owner, manager, front desk, coach, member. Login by one-time link or code sent by email (WhatsApp added in phase 4). Protect every organiser route by role; members only see /member.
2. Members: add, edit, pause, resume, cancel. Fields as in the schema, including separate WhatsApp and social media consent.
3. Packages: monthly, fixed term (minimum months) and session pack (once-off, valid for N months), with price, sessions included, joining fee, sim race included, on sale. Drop-in rates as a named list. Race entry price per athlete. Price changes apply to future invoices only.
4. Indemnity: versioned wording; signing page reached by a one-time link (read, emergency contact, accept indemnity, members also accept the membership agreement, optional social consent, drawn signature). Store everything in docs/INDEMNITY-CONTROLS.md section 4 and generate a PDF into private storage. Front-desk tablet signing and paper upload (file, date, version, checked by). Publishing a new version requires everyone to sign again.
5. Audit log for every manual change, visible to owners and managers.
```

## Phase 2: Classes and the member zone

```
1. Class types with default capacity and duration; recurring timetable; per-class capacity override; cancel a class (notify booked members).
2. Changing capacity: bigger promotes from the waitlist in order; smaller moves the most recent bookings to the front of the waitlist. Notify affected members.
3. Coaches: profiles, assignment to classes, coach login that sees only their own classes, posts workouts per class.
4. Member zone (/member): home, book classes (week view, spots left, book / cancel / join waitlist / leave waitlist), my calendar (month view + private calendar subscription URL), my PBs (phase 6 data), playlist requests, indemnity and mandate status.
5. Booking rules, editable by owners: booking window (14 days), free cancellation cut-off (2 hours; later cancellations use a session), indemnity required to book, optional block when an invoice is overdue by N days, automatic waitlist promotion.
6. Session limits: monthly packages count bookings and attended classes per calendar month; packs count until expiry; a waitlist place uses no session until promoted.
7. Organiser class window shows the roster with indemnity flags and the waitlist; overview shows the latest bookings.
```

## Phase 3: Payments with Paystack and Netcash

```
1. Invoices for memberships, joining fees, packs, drop-ins and race entries, numbered INV-YYMM-<member>.
2. Paystack checkout for once-off payments and for members paying invoices in the member zone; the charge.success webhook (verified with x-paystack-signature) marks invoices paid.
3. Paystack Payment Requests per outstanding invoice, sent as payment links.
4. Card subscriptions through Paystack (save the reusable authorization on the first payment and charge it on the collection day). DebiCheck debit orders through Netcash for members who choose a debit order. Never store card or bank numbers.
5. Debit order runs for the 1st and 25th, moved off public holidays: review included and excluded members, submit, process results with reason codes. Failed collections become alerts.
6. Staff actions: retry collection, mark paid by EFT or cash (audited), update bank details (sends a new mandate link).
```

## Phase 4: Messaging

```
1. WhatsApp Business Platform through [provider] with Meta-approved templates (see docs/INTEGRATIONS.md), and email through [provider] from our domain.
2. Consent-aware sending: WhatsApp only with opt-in, otherwise email.
3. Single and bulk sends from Alerts with a preview; every message logged with delivery status.
4. Automations: failed debit order (day 0, 3, 7), unpaid race entry (24 hours after sign-up and 2 days before entries close), unpaid drop-in (next morning), unsigned indemnity (day 0, 2, 5), waitlist promotion, class cancellation. Stop as soon as the item is paid or signed.
5. Login codes by WhatsApp as well as email.
```

## Phase 5: Billing oversight and coach payouts

```
1. Billing oversight page for owners and managers, per month: billed, collected, collection rate, paid first time, recovered after a failure, still outstanding; collection rate by month; money owed by age (0–30, 31–60, 61–90, 90+); by package; by payment method; expected value of next month's runs; the audit log. CSV export of invoices.
2. Monthly billing pack emailed as a PDF to configured recipients on the 3rd.
3. Coach statements from classes taught and RFID attendance (rate per class plus bonus per athlete over 12); approve, email to the coach, pay through Paystack Transfers; coaches are Paystack transfer recipients and the app stores only the recipient code.
4. Income report with coach pay deducted.
```

## Phase 6: Sim races, RFID and the PB wall

```
1. Move race entries, heats and race pricing from the race site into this database. Captain pays for the team or each teammate pays; every teammate signs the indemnity separately; heats exclude unsigned athletes.
2. RFID timing CSV import (columns in docs/INTEGRATIONS.md); members add official HYROX results with optional splits.
3. RFID door check-in webhook: allow or refuse (no current indemnity, paused, no sessions left); refusals alert the coach on duty and are logged; attendance comes from allowed check-ins.
4. PB wall: leaderboard by division, athlete progression and splits, weakest stations vs facility median, facility training trends, official vs sim comparison.
```

## Phase 7: Extras

```
1. Spotify: approved song requests added to the facility playlist through the Web API with the facility account's refresh token; explicit tracks flagged; optional auto-add.
2. Social cards (1080 × 1350 PNG) for PBs and top improvers, only for members with social media consent.
3. Drop-in regulars flagged (4+ in 60 days) with convert-to-member.
```
