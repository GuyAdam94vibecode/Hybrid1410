# Working in this repository

Hybrid 1410 is a hybrid fitness facility in Kempton Park, South Africa, built for Hyrox-style training, with a sim race every two months. This repo holds a clickable prototype, the product spec and a proposed database schema for the real system.

## What's here

- `prototype/index.html` is a single-file static prototype. It contains the organiser back office, the member zone (`/member` or `#member`) and the public launch waitlist page (`/join` or `#join`), working on seeded sample data held in memory. It is the reference for screens, copy and behaviour, not production code. Keep it working when you change it. Test by opening it in a browser; no build step.
- `docs/SPEC.md` holds roles, modules, business rules and the phased roadmap. It is the source of truth for behaviour.
- `docs/INTEGRATIONS.md` covers Paystack (checkout, payment requests, card subscriptions, transfers), Netcash DebiCheck debit orders, WhatsApp, email, Spotify, RFID and e-signing.
- `docs/INDEMNITY-CONTROLS.md` describes the controls that stop anyone training or racing without a current signed indemnity.
- `docs/BUILD-PROMPTS.md` contains the phased build briefs.
- `db/schema.ts` is the proposed Postgres schema in Drizzle ORM.

## Conventions

- Currency is ZAR. Store money as integer cents, and show it as `R1 250` (en-ZA formatting, space as thousands separator).
- Time zone is Africa/Johannesburg. Store timestamps as `timestamptz`.
- UI copy is plain, active, sentence case, from the member's or organiser's point of view. Buttons say what happens ("Pay R900", "Send payment link").
- Never store card numbers or bank account numbers. Paystack (and Netcash for debit orders) hold them and the app keeps only their references and authorization codes.
- Verify the signature of every webhook (Paystack's `x-paystack-signature`, Netcash, the WhatsApp provider, RFID) before acting on it.
- Price changes apply to future charges only. Every invoice stores the amount actually charged.
- Anything done by hand (marking paid, price changes, class size changes, paper indemnity uploads, payouts) writes an audit log entry with who did it.
- POPIA: collect WhatsApp consent and social media consent separately and explicitly, and keep personal data out of logs.
- Indemnity signatures are immutable. A new wording is a new version and a new signature.

## Roles

Owner, manager (finance), front desk, coach and member. Billing oversight and payouts are for owners and managers only. Coaches see and edit only their own classes and workouts.
