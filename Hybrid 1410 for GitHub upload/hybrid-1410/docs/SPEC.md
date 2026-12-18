# Hybrid 1410 product spec

This spec describes how the real system should behave. `prototype/index.html` shows every screen described here working on sample data.

## Who uses it

| Role | Can do |
| --- | --- |
| Owner | Everything, including billing oversight, payouts, prices and user roles |
| Manager (finance) | Billing oversight, debit order runs, coach statements and payouts, reports, members |
| Front desk | Members, drop-ins, check-in, tablet signing, paper indemnity uploads, marking cash or EFT payments |
| Coach | Their own classes: rosters, attendance and workouts. Song requests. Can't see billing |
| Member | Member zone only: their bookings, invoices, PBs, playlist requests and documents |

Drop-in visitors and race athletes don't log in. They act through links sent by WhatsApp or email (payment, signing).

## Modules

### 1. Member zone

- **Login:** a one-time link or code sent by email or WhatsApp, with no passwords.
- **Home:** overdue invoice and unsigned indemnity banners, sessions left, upcoming bookings, next class with the posted workout and session playlist, sim PB and next race.
- **Book classes:** a week view with spots left per class. Book, cancel, or join and leave a waitlist. The reason a class can't be booked is shown in plain words.
- **My calendar:** a month view of bookings, waitlists, race day and debit order dates, plus an export to the member's own calendar. The prototype exports an .ics file. The live version should offer a subscribe link that stays up to date.
- **Payments:** invoices with status, pay one or all outstanding through Paystack, and a link to update card or bank details.
- **My PBs:** sim results from RFID timing, a progress chart, adding official HYROX results with optional splits, weakest stations against the facility median, and social media consent.
- **Playlist:** request a song by Spotify link or by title and artist, see the status of their requests, and open the playlist in Spotify.
- **Indemnity:** status, a signed copy, signing the current version, and the debit order mandate status.

### 2. Classes and bookings

- Class types have a default size, set under Coaches & classes → Class sizes. Each class can override its size.
- Making a class bigger moves people off the waitlist in order and tells them by WhatsApp.
- Making a class smaller moves the most recent bookings to the front of the waitlist and tells them.
- The class window shows the booked roster, flags anyone without a current indemnity, and shows the waitlist.
- Attendance comes from RFID check-ins.

**Booking rules** (editable under Prices & packages → Booking rules):

| Rule | Default |
| --- | --- |
| How far ahead members can book | 14 days |
| Free cancellation cut-off | 2 hours before class. A later cancellation still uses a session |
| Current indemnity required to book | On |
| Block bookings when an invoice is overdue | Off, threshold 30 days |
| Give a cancelled spot to the first person on the waitlist automatically | On |

Sessions:

- Monthly packages with a session limit count bookings plus attended classes in the calendar month.
- Session packs count against the pack until it expires.
- Unlimited packages have no limit.
- A waitlist place doesn't use a session until it turns into a booking.

### 3. Coaches and workouts

- **Coach records:** rate per class, plus a bonus per athlete above 12. Coaches add their bank details through a secure link, and they're registered as Paystack transfer recipients.
- **Timetable:** weekly. Classes without a coach show as alerts.
- **Workouts:** the coach posts the workout for each class. Members see it in the booking and on Home.
- **Monthly statements:** built from classes taught (held and not cancelled) and attendance. An owner or manager approves them, then pays through Paystack Transfers.
- **Facility playlist:** a Spotify link the organiser sets. Each class can have its own playlist. Member song requests are approved by a coach, or go straight onto the playlist if auto-add is on.

### 4. Memberships, packages and prices

- **Package types:** monthly, fixed term (minimum months) and session pack (once-off, valid for N months).
- **Package fields:** price, sessions included, joining fee, whether every sim race is included, and whether it's on sale.
- **Drop-in rates:** a list of named rates (standard, student, Saturday sim) used when recording a drop-in.
- **Race entry price:** per athlete. Doubles pay 2× and relay teams 4× when the captain pays.
- **Price changes:** apply to future charges only and are written to the audit log.

### 5. Billing

- Monthly packages are collected by DebiCheck debit order or card subscription on the 1st or 25th. Collection dates move off public holidays.
- Debit order runs show who is included and who is left out (paused, no approved mandate, session pack) before the batch is submitted.
- Failed collections come back with a reason and land in Alerts. A payment link goes out the same day, and again after 3 and 7 days.
- Members pay outstanding invoices in the member zone. Staff can retry a collection or mark an invoice paid by EFT or cash, which is audited.

### 6. Billing oversight (owners and managers)

- **Month view:**
  - billed, collected and collection rate;
  - paid first time;
  - recovered after a failure;
  - still outstanding.
- **Breakdowns:** collection rate by month, money owed by age (0–30, 31–60, 61–90, over 90 days), and results by package and by payment method.
- **Next month's collections:** expected value of the 1st and 25th runs, and how many members are left out.
- **Manual changes:** the full audit log of who did what by hand.
- **Exports and reports:** an invoice export as CSV, and a monthly billing pack emailed to management on the 3rd.

### 7. Drop-ins

- **Recording a visit:** the visitor, session, rate and payment (Paystack card, Instant EFT, cash, or a Paystack payment link afterwards). A first visit automatically sends an indemnity link.
- **Regulars:** visitors with 4 or more drop-ins in 60 days are flagged, with a convert-to-member action.

### 8. Sim races

- **Entries:** R150 per athlete by default. The captain pays for the team, or each teammate pays their own share.
- **Heats:** the heat builder leaves out athletes without a current indemnity. Every teammate signs separately.
- **Results:** RFID timing imports splits per athlete. Results feed the PB wall.

### 9. PB wall and analytics

- **PB wall:** a leaderboard by division with improvement since the athlete's first sim.
- **Athlete view:** a progression chart, splits, and weakest stations against the facility median.
- **Training trends:** a facility-wide engine versus station-strength bias, the gap to the top 10 by segment, and official race versus sim differences.
- **Social cards:** 1080 × 1350 PNGs, available only for members who gave social media consent.

### 10. Indemnities and membership agreements

See `INDEMNITY-CONTROLS.md`. In short:

- Everyone signs before training or racing, and members accept the membership agreement in the same step.
- Signing happens online from a link, on the front-desk tablet, or on paper with a staff-checked upload.
- Booking, door check-in and race heats are all blocked until the person has signed.

### 11. Messaging

- **Payment links:** sent by WhatsApp (with consent) and email, one at a time or to a whole alert list.
- **Automatic reminders:** for failed debit orders, unpaid race entries, unpaid drop-ins and unsigned indemnities.
- **Booking updates:** a member who moves off or onto a waitlist, or whose class is cancelled, is told.
- **Delivery tracking:** every message is logged with its delivery status.

### 12. Launch waitlist

Hybrid 1410 is a new facility, so pre-launch marketing drives everyone to one waitlist page.

**Public page (`/join`):**
- the opening date, what the facility offers, the founding offer and a FAQ;
- a sign-up form: name, email, mobile, interest, preferred training times, Hyrox experience, how they heard, and a referral code (filled in from `?ref=`);
- after signing up, the person sees their place on the list, their personal referral link and a WhatsApp share button. Each friend who joins with their link moves them up 3 places.

**Organiser tab (Launch waitlist):**
- **Numbers:** how many are on the list, new this week, the share that came from referrals, founding spots left and open invites.
- **Demand:** sign-ups per week, where people heard about Hybrid 1410, when they want to train and what they're interested in. Use the training times to set the opening timetable.
- **Referrers and campaign links:** the top referrers; tracked links per channel; a QR code for flyers.
- **Founding offer settings:** opening day, founding spots, founding price, how long the price is locked, joining fee waiver, places moved up per referral, and whether the page is open.
- **The list:** in order, with search, invite the next N, resend, mark declined, and add as a member (prefilled), which marks them as joined. Export to CSV.

### 13. Alerts

A single list of everything that needs attention:

- missed membership payments;
- members who can't be billed;
- bookings without a current indemnity;
- unsigned indemnities;
- unpaid race entries and drop-ins;
- classes without a coach.

## Roadmap

| Phase | Scope | Done when |
| --- | --- | --- |
| 0. Launch waitlist | Public `/join` page, referral codes and positions, campaign links and QR code, Launch waitlist tab, founding invites | The campaign is live and collecting sign-ups before opening day |
| 1. Foundations | Database, roles and login, members, packages, drop-in rates, indemnity versions and e-signing, audit log | Staff can add members, and every member has signed online |
| 2. Classes | Class types, timetable, coaches, workouts, member zone booking with waitlists and rules, calendar subscription | Members book their week in the member zone |
| 3. Payments | Paystack checkout, payment requests and card subscriptions, Netcash DebiCheck mandates and debit order runs, invoices, failed-collection handling, member payments | The 1st-of-month collection runs and failures are chased |
| 4. Messaging | WhatsApp and email providers, templates, consent, automations, delivery log | Reminders go out without staff sending them |
| 5. Oversight and payouts | Billing oversight, monthly billing pack, coach statements, Paystack Transfers | Management gets the pack on the 3rd and coaches are paid from the platform |
| 6. Races and RFID | Race entries in the same database, heats, RFID result import, door check-in with indemnity gate, PB wall | Race #15 is run end to end on the platform |
| 7. Extras | Spotify song requests through the API, social cards, training-trend analytics | Members request songs and share PB cards |

## Decisions still open

- Debit orders through Netcash (DebiCheck) alongside Paystack, or card subscriptions only through Paystack.
- Whether Paystack Transfers is enabled for your account, for paying coaches from the platform.
- Which WhatsApp Business provider to use (Clickatell, 360dialog or Twilio).
- The RFID vendor, its door integration and its timing export format. The prototype assumes the CSV columns in `INTEGRATIONS.md`.
- The indemnity and membership agreement wording, which needs an attorney's review.
- Under-18 athletes: whether to allow them and how a guardian signs.
- Keep HYROX to descriptive use only (for example "Hyrox-style training" and official HYROX race results), now that the facility trades as Hybrid 1410.
- Music licensing for class playlists.
