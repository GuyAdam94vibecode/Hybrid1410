# Integrations

Every secret listed here goes in Netlify environment variables (see `.env.example`). Each provider's webhook is verified before the app acts on it.

## Paystack

Paystack handles every payment except DebiCheck debit orders. Start with test keys. Verify webhooks by checking the `x-paystack-signature` header: an HMAC-SHA512 of the raw request body, signed with your secret key.

| Paystack feature | Used for | Flow |
| --- | --- | --- |
| Checkout (Popup or redirect) | Race entries, drop-ins, session packs, joining fees, members paying invoices | The app initialises a transaction for the invoice amount. The person pays by card, Instant EFT or another channel Paystack has switched on for your account. The `charge.success` webhook marks the invoice paid |
| Payment Requests | Reminders by WhatsApp or email | One request per outstanding invoice, so each person pays the exact amount from their own link |
| Card subscriptions | Monthly memberships paid by card | The first payment saves a reusable authorization. The app charges it on the 1st or 25th with a recurring charge, or uses a Paystack plan and subscription |
| Transfers | Coach pay | Each coach is a transfer recipient. Approved statements are paid from your Paystack balance. Confirm with Paystack that Transfers is enabled on your South African account |

The app stores only Paystack customer codes, authorization codes and recipient codes, never card or bank account numbers.

## DebiCheck debit orders (Netcash)

Paystack's recurring billing in South Africa is card-based. Members who want to pay by debit order need a DebiCheck mandate through a debit order provider such as Netcash:

- the member approves the mandate once in their banking app;
- the app submits a batch for the 1st or 25th;
- results come back per member with a reason code.

Both providers feed the same invoice model, so failed collections, payment links and billing oversight work identically.

If you would rather keep everything in Paystack, make card subscriptions the only monthly option. The trade-off is more failures when cards expire or are replaced.

## Launch waitlist

- **The page:** `/join` collects name, email, mobile, interest, preferred training times, Hyrox experience and how they heard about Hybrid 1410. Marketing consent is required to join; WhatsApp consent is a separate, optional tick.
- **Confirmation:** each sign-up gets a confirmation email. Use double opt-in if your email provider recommends it for deliverability.
- **Campaign tracking:** each channel gets its own link (`?utm_source=instagram`, `flyer`, `tiktok` and so on). The QR code on flyers uses the `flyer` link.
- **Referrals:** each person gets a code (`?ref=CODE`). Every friend who signs up with it moves them up a set number of places, three by default.
- **Founding invites:** invites go out in order by WhatsApp and email with a 7-day claim link. The link opens member sign-up with the founding price applied, then the indemnity and payment setup.

## WhatsApp Business Platform

- **Provider:** Clickatell, 360dialog or Twilio, on a dedicated business number.
- **Templates:** business-initiated messages need Meta-approved templates. Submit these:
  - membership payment failed, with a link;
  - race entry unpaid, with a link;
  - drop-in unpaid, with a link;
  - indemnity to sign, with a link;
  - waitlist spot confirmed;
  - class cancelled;
  - login code.
- **Consent:** only message people who opted in. Everyone else gets email only.
- **Delivery:** the provider's delivery webhooks update the message log.

## Email

- **Provider:** Postmark, Resend or SendGrid, sending from your own domain with SPF and DKIM set up.
- **What it sends:** receipts, statements, the monthly billing pack, and the same reminders as WhatsApp.

## Spotify

**Collaborative playlist:** the organiser pastes the invite link. Members can open it and add songs themselves.

**Song requests:** the member zone takes a Spotify track link or a title and artist. On approval, the app adds the track to the facility playlist through Spotify's Web API:

- it uses the Hybrid 1410 account's authorisation, stored as a refresh token, with permission to modify the playlist;
- it flags explicit tracks before approval.

**Licensing:** Spotify's consumer accounts are licensed for personal, non-commercial use. Playing music in a commercial gym normally needs a business music service and public performance licences (SAMRO and SAMPRA in South Africa). Confirm this before playing the playlist in classes. The song request feature works the same with a business music service that has an API.

## RFID

**Timing import** for sim races takes a CSV, one row per athlete, with these columns:

```
member_id, run1, run2, run3, run4, run5, run6, run7, run8,
skierg, sled_push, sled_pull, burpee_broad_jumps, row,
farmers_carry, sandbag_lunges, wall_balls, roxzone
```

- Times are `m:ss` or `h:mm:ss`.
- Set the timing software to export the member number as the athlete ID.
- The prototype's "Import RFID results" accepts exactly this format.

**Door check-in** is a webhook from the RFID reader to the app with the tag ID and time. The app answers allow or refuse:

- It refuses anyone without a current indemnity, a paused membership, or no session left.
- A refusal alerts the coach on duty.
- Attendance and session counts come from allowed check-ins.

## E-signing

The signing page is built into the app. It shows the indemnity and agreement, takes the emergency contact, and captures a drawn signature after a one-time code check. It stores everything listed in `INDEMNITY-CONTROLS.md` and generates a PDF.

If your attorney or insurer asks for a third-party signing service, use one with an audit trail certificate and keep its signing reference on the signature record.

## Calendar

The prototype exports an .ics file of a member's bookings. The live version should give each member a private calendar subscription URL instead, so new bookings and cancellations appear in their phone's calendar automatically.
