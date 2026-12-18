// Proposed Postgres schema for Hybrid 1410 (Drizzle ORM).
// Money is stored as integer cents (ZAR). Timestamps are timestamptz.
// Card and bank account numbers are never stored: Paystack (and Netcash for debit orders) hold them and we keep references.

import {
  pgTable, pgEnum, uuid, text, integer, boolean, timestamp, date, jsonb, uniqueIndex, index,
} from 'drizzle-orm/pg-core';

const id = () => uuid('id').primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// ---------- people ----------
export const role = pgEnum('role', ['owner', 'manager', 'front_desk', 'coach', 'member']);

export const users = pgTable('users', {
  id: id(),
  role: role('role').notNull(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  whatsappConsent: boolean('whatsapp_consent').notNull().default(false),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('users_email_idx').on(t.email), uniqueIndex('users_phone_idx').on(t.phone)]);

export const memberStatus = pgEnum('member_status', ['active', 'paused', 'cancelled']);
export const payMethod = pgEnum('pay_method', ['debicheck', 'card', 'none']);
export const mandateStatus = pgEnum('mandate_status', ['not_needed', 'awaiting_approval', 'approved', 'declined', 'cancelled']);
export const division = pgEnum('division', ['open_men', 'open_women', 'pro_men', 'pro_women']);

export const members = pgTable('members', {
  id: id(),
  userId: uuid('user_id').notNull().references(() => users.id),
  memberNo: text('member_no').notNull(),
  status: memberStatus('status').notNull().default('active'),
  packageId: uuid('package_id').notNull().references(() => packages.id),
  division: division('division'),
  socialConsent: boolean('social_consent').notNull().default(false),
  payMethod: payMethod('pay_method').notNull().default('debicheck'),
  debitDay: integer('debit_day'), // 1 or 25
  paystackCustomerCode: text('paystack_customer_code'),
  paystackAuthorizationCode: text('paystack_authorization_code'), // reusable card authorization for subscriptions
  mandateRef: text('mandate_ref'), // Netcash DebiCheck mandate
  mandateStatus: mandateStatus('mandate_status').notNull().default('awaiting_approval'),
  rfidTag: text('rfid_tag'),
  joinedOn: date('joined_on').notNull(),
  emergencyContactName: text('emergency_contact_name'),
  emergencyContactPhone: text('emergency_contact_phone'),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('members_no_idx').on(t.memberNo), uniqueIndex('members_rfid_idx').on(t.rfidTag)]);

export const visitors = pgTable('visitors', {
  id: id(),
  name: text('name').notNull(),
  phone: text('phone'),
  email: text('email'),
  whatsappConsent: boolean('whatsapp_consent').notNull().default(false),
  convertedToMemberId: uuid('converted_to_member_id').references(() => members.id),
  createdAt: createdAt(),
});

// ---------- packages and prices ----------
export const packageType = pgEnum('package_type', ['monthly', 'term', 'pack']);

export const packages = pgTable('packages', {
  id: id(),
  name: text('name').notNull(),
  type: packageType('type').notNull(),
  priceCents: integer('price_cents').notNull(), // per month, or once-off for a pack
  sessions: integer('sessions'), // per month, or in the pack; null = unlimited
  termMonths: integer('term_months'), // minimum term, or pack validity
  joinFeeCents: integer('join_fee_cents').notNull().default(0),
  includesSimRace: boolean('includes_sim_race').notNull().default(false),
  onSale: boolean('on_sale').notNull().default(true),
  createdAt: createdAt(),
});

export const sessionPacks = pgTable('session_packs', {
  id: id(),
  memberId: uuid('member_id').notNull().references(() => members.id),
  packageId: uuid('package_id').notNull().references(() => packages.id),
  sessionsTotal: integer('sessions_total').notNull(),
  purchasedAt: timestamp('purchased_at', { withTimezone: true }).notNull(),
  expiresOn: date('expires_on').notNull(),
});

export const dropInRates = pgTable('drop_in_rates', {
  id: id(),
  name: text('name').notNull(),
  priceCents: integer('price_cents').notNull(),
  active: boolean('active').notNull().default(true),
});

// ---------- classes and bookings ----------
export const classTypes = pgTable('class_types', {
  id: id(),
  key: text('key').notNull(),
  name: text('name').notNull(),
  defaultCapacity: integer('default_capacity').notNull(),
  durationMin: integer('duration_min').notNull().default(60),
}, (t) => [uniqueIndex('class_types_key_idx').on(t.key)]);

export const coaches = pgTable('coaches', {
  id: id(),
  userId: uuid('user_id').notNull().references(() => users.id),
  rateCents: integer('rate_cents').notNull(),
  bonusPerAthleteCents: integer('bonus_per_athlete_cents').notNull().default(0),
  bonusThreshold: integer('bonus_threshold').notNull().default(12),
  payoutRef: text('payout_ref'), // Paystack transfer recipient code
  payoutVerified: boolean('payout_verified').notNull().default(false),
});

export const classStatus = pgEnum('class_status', ['scheduled', 'cancelled']);

export const classes = pgTable('classes', {
  id: id(),
  classTypeId: uuid('class_type_id').notNull().references(() => classTypes.id),
  coachId: uuid('coach_id').references(() => coaches.id),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  capacity: integer('capacity').notNull(),
  status: classStatus('status').notNull().default('scheduled'),
  playlistUrl: text('playlist_url'),
}, (t) => [index('classes_starts_idx').on(t.startsAt)]);

export const workouts = pgTable('workouts', {
  id: id(),
  classId: uuid('class_id').notNull().references(() => classes.id),
  title: text('title').notNull(),
  body: text('body').notNull(),
  postedBy: uuid('posted_by').notNull().references(() => users.id),
  postedAt: createdAt(),
}, (t) => [uniqueIndex('workouts_class_idx').on(t.classId)]);

export const bookingStatus = pgEnum('booking_status', ['booked', 'waitlist', 'cancelled', 'attended', 'no_show']);

export const bookings = pgTable('bookings', {
  id: id(),
  classId: uuid('class_id').notNull().references(() => classes.id),
  memberId: uuid('member_id').notNull().references(() => members.id),
  status: bookingStatus('status').notNull(),
  waitlistSeq: integer('waitlist_seq'),
  lateCancel: boolean('late_cancel').notNull().default(false), // still uses a session
  createdAt: createdAt(),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
}, (t) => [uniqueIndex('bookings_class_member_idx').on(t.classId, t.memberId), index('bookings_member_idx').on(t.memberId)]);

export const checkIns = pgTable('check_ins', {
  id: id(),
  memberId: uuid('member_id').references(() => members.id),
  visitorId: uuid('visitor_id').references(() => visitors.id),
  classId: uuid('class_id').references(() => classes.id),
  rfidTag: text('rfid_tag'),
  at: timestamp('at', { withTimezone: true }).notNull(),
  allowed: boolean('allowed').notNull(),
  refusalReason: text('refusal_reason'), // no_indemnity | paused | no_sessions | unknown_tag
});

export const dropIns = pgTable('drop_ins', {
  id: id(),
  visitorId: uuid('visitor_id').notNull().references(() => visitors.id),
  rateId: uuid('rate_id').notNull().references(() => dropInRates.id),
  classId: uuid('class_id').references(() => classes.id),
  visitedOn: date('visited_on').notNull(),
  invoiceId: uuid('invoice_id').references(() => invoices.id),
});

// ---------- billing ----------
export const invoiceKind = pgEnum('invoice_kind', ['membership', 'join_fee', 'pack', 'drop_in', 'race_entry']);
export const invoiceStatus = pgEnum('invoice_status', ['open', 'paid', 'failed', 'void']);

export const invoices = pgTable('invoices', {
  id: id(),
  number: text('number').notNull(),
  kind: invoiceKind('kind').notNull(),
  memberId: uuid('member_id').references(() => members.id),
  visitorId: uuid('visitor_id').references(() => visitors.id),
  raceEntryId: uuid('race_entry_id').references(() => raceEntries.id),
  period: text('period'), // YYYY-MM for memberships
  amountCents: integer('amount_cents').notNull(), // the amount actually charged
  status: invoiceStatus('status').notNull().default('open'),
  dueOn: date('due_on').notNull(),
  attempts: integer('attempts').notNull().default(0),
  failureReason: text('failure_reason'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  paidVia: text('paid_via'), // debicheck | card | checkout_card | instant_eft | payment_link | eft_manual | cash
  debitRunId: uuid('debit_run_id').references(() => debitRuns.id),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('invoices_number_idx').on(t.number), index('invoices_status_idx').on(t.status)]);

export const payments = pgTable('payments', {
  id: id(),
  invoiceId: uuid('invoice_id').notNull().references(() => invoices.id),
  provider: text('provider').notNull().default('paystack'), // paystack | netcash
  providerRef: text('provider_ref').notNull(),
  method: text('method').notNull(),
  amountCents: integer('amount_cents').notNull(),
  status: text('status').notNull(), // succeeded | failed | refunded
  raw: jsonb('raw'), // verified webhook payload
  createdAt: createdAt(),
}, (t) => [uniqueIndex('payments_provider_ref_idx').on(t.providerRef)]);

export const paymentLinks = pgTable('payment_links', {
  id: id(),
  invoiceId: uuid('invoice_id').notNull().references(() => invoices.id),
  url: text('url').notNull(),
  providerRef: text('provider_ref').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

export const debitRuns = pgTable('debit_runs', {
  id: id(),
  collectionDate: date('collection_date').notNull(),
  status: text('status').notNull(), // draft | submitted | completed
  totalCents: integer('total_cents').notNull(),
  submittedBy: uuid('submitted_by').references(() => users.id),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
});

export const coachStatements = pgTable('coach_statements', {
  id: id(),
  coachId: uuid('coach_id').notNull().references(() => coaches.id),
  month: text('month').notNull(), // YYYY-MM
  classesTaught: integer('classes_taught').notNull(),
  athletes: integer('athletes').notNull(),
  baseCents: integer('base_cents').notNull(),
  bonusCents: integer('bonus_cents').notNull(),
  status: text('status').notNull().default('draft'), // draft | approved | paid
  approvedBy: uuid('approved_by').references(() => users.id),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  payoutRef: text('payout_ref'),
}, (t) => [uniqueIndex('coach_statements_month_idx').on(t.coachId, t.month)]);

// ---------- races and results ----------
export const races = pgTable('races', {
  id: id(),
  number: integer('number').notNull(),
  date: date('date').notNull(),
  capacity: integer('capacity').notNull(),
  entriesCloseAt: timestamp('entries_close_at', { withTimezone: true }).notNull(),
  pricePerAthleteCents: integer('price_per_athlete_cents').notNull(),
}, (t) => [uniqueIndex('races_number_idx').on(t.number)]);

export const raceEntries = pgTable('race_entries', {
  id: id(),
  raceId: uuid('race_id').notNull().references(() => races.id),
  ref: text('ref').notNull(),
  division: text('division').notNull(), // Singles Open, Doubles Mixed, Team Relay ...
  teamName: text('team_name'),
  payMode: text('pay_mode').notNull(), // self | captain_pays | each_pays
  createdAt: createdAt(),
}, (t) => [uniqueIndex('race_entries_ref_idx').on(t.ref)]);

export const raceAthletes = pgTable('race_athletes', {
  id: id(),
  entryId: uuid('entry_id').notNull().references(() => raceEntries.id),
  memberId: uuid('member_id').references(() => members.id),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  isCaptain: boolean('is_captain').notNull().default(false),
  heat: integer('heat'),
  heatStartsAt: timestamp('heat_starts_at', { withTimezone: true }),
});

export const resultSource = pgEnum('result_source', ['sim', 'official']);

export const results = pgTable('results', {
  id: id(),
  memberId: uuid('member_id').notNull().references(() => members.id),
  source: resultSource('source').notNull(),
  raceId: uuid('race_id').references(() => races.id),
  eventName: text('event_name').notNull(),
  eventDate: date('event_date').notNull(),
  division: division('division'),
  totalSeconds: integer('total_seconds').notNull(),
  splits: jsonb('splits').$type<Record<string, number>>(), // run1..run8, skierg, sled_push, ..., roxzone (seconds)
  createdAt: createdAt(),
}, (t) => [index('results_member_idx').on(t.memberId)]);

// ---------- indemnities and agreements ----------
export const indemnityVersions = pgTable('indemnity_versions', {
  id: id(),
  version: integer('version').notNull(),
  text: text('text').notNull(),
  textSha256: text('text_sha256').notNull(),
  agreementText: text('agreement_text'), // membership agreement shown to members
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull(),
  publishedBy: uuid('published_by').notNull().references(() => users.id),
}, (t) => [uniqueIndex('indemnity_versions_version_idx').on(t.version)]);

export const signMethod = pgEnum('sign_method', ['online', 'tablet', 'paper']);

// Immutable: never update a signature row. A new wording means a new row.
export const signatures = pgTable('signatures', {
  id: id(),
  memberId: uuid('member_id').references(() => members.id),
  visitorId: uuid('visitor_id').references(() => visitors.id),
  raceAthleteId: uuid('race_athlete_id').references(() => raceAthletes.id),
  versionId: uuid('version_id').notNull().references(() => indemnityVersions.id),
  method: signMethod('method').notNull(),
  signerName: text('signer_name').notNull(),
  verifiedContact: text('verified_contact'), // email or phone confirmed by one-time code
  signatureImageKey: text('signature_image_key'), // private storage
  pdfKey: text('pdf_key'), // generated signed copy, or the paper scan
  agreementAccepted: boolean('agreement_accepted').notNull().default(false),
  emergencyContactName: text('emergency_contact_name'),
  emergencyContactPhone: text('emergency_contact_phone'),
  ip: text('ip'),
  userAgent: text('user_agent'),
  checkedBy: uuid('checked_by').references(() => users.id), // paper copies
  signedAt: timestamp('signed_at', { withTimezone: true }).notNull(),
  expiresOn: date('expires_on').notNull(), // 12 months after signing
}, (t) => [index('signatures_member_idx').on(t.memberId), index('signatures_visitor_idx').on(t.visitorId)]);

// ---------- launch waitlist ----------
export const waitlistStatus = pgEnum('waitlist_status', ['waiting', 'invited', 'joined', 'declined']);

export const waitlist = pgTable('waitlist', {
  id: id(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  interest: text('interest'), // monthly | partner | student | pack | races
  trainingTimes: jsonb('training_times').$type<string[]>(), // early | lunch | evening | weekend
  experience: text('experience'), // new | done | regular
  source: text('source'), // from the form or ?utm_source=
  referralCode: text('referral_code').notNull(), // their own code
  referredBy: text('referred_by'), // the code they signed up with
  marketingConsent: boolean('marketing_consent').notNull(), // required to join
  whatsappConsent: boolean('whatsapp_consent').notNull().default(false),
  status: waitlistStatus('status').notNull().default('waiting'),
  invitedAt: timestamp('invited_at', { withTimezone: true }),
  inviteExpiresAt: timestamp('invite_expires_at', { withTimezone: true }),
  memberId: uuid('member_id').references(() => members.id), // once they join
  createdAt: createdAt(),
}, (t) => [uniqueIndex('waitlist_email_idx').on(t.email), uniqueIndex('waitlist_code_idx').on(t.referralCode)]);

// ---------- messaging, playlist, audit, settings ----------
export const messages = pgTable('messages', {
  id: id(),
  channel: text('channel').notNull(), // whatsapp | email
  template: text('template').notNull(),
  to: text('to').notNull(),
  invoiceId: uuid('invoice_id').references(() => invoices.id),
  signatureRequestFor: uuid('signature_request_for'), // member, visitor or race athlete id
  bookingId: uuid('booking_id').references(() => bookings.id),
  status: text('status').notNull().default('queued'), // queued | sent | delivered | read | failed
  providerRef: text('provider_ref'),
  sentAt: timestamp('sent_at', { withTimezone: true }),
  createdAt: createdAt(),
});

export const songRequests = pgTable('song_requests', {
  id: id(),
  memberId: uuid('member_id').notNull().references(() => members.id),
  title: text('title').notNull(),
  artist: text('artist'),
  spotifyTrackId: text('spotify_track_id'),
  explicit: boolean('explicit'),
  status: text('status').notNull().default('pending'), // pending | added | declined
  decidedBy: uuid('decided_by').references(() => users.id),
  createdAt: createdAt(),
});

export const auditLog = pgTable('audit_log', {
  id: id(),
  actorId: uuid('actor_id').references(() => users.id),
  action: text('action').notNull(), // e.g. invoice.mark_paid_eft, package.price_change, class.capacity_change
  entity: text('entity').notNull(),
  entityId: uuid('entity_id'),
  details: jsonb('details'),
  at: createdAt(),
}, (t) => [index('audit_log_at_idx').on(t.at)]);

// Booking rules, indemnity controls, reminder schedules, report recipients.
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedBy: uuid('updated_by').references(() => users.id),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
