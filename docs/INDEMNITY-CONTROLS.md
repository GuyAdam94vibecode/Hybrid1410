# Indemnity and contract controls

**The risk:** someone trains, checks in or races without a current signed indemnity, or a member is billed without a signed membership agreement. Then there is no record to rely on if something goes wrong.

**The aim:** nobody can train or race without a current signature, and management can prove it at any time.

## 1. Preventive controls: stop it happening

| Control | How it works | Prototype |
| --- | --- | --- |
| Sign at sign-up | A member account isn't active until the indemnity and membership agreement are signed in one step. Drop-in visitors get the link automatically on their first visit, and race athletes when they enter | Add member and Record drop-in both send the link |
| No signature, no booking | The member zone won't book a class without a current signature, and explains why | Booking rules → "Members must have signed" |
| No signature, no entry | RFID check-in refuses entry and alerts the coach on duty | Indemnities → Controls |
| No signature, no heat | The race heat builder leaves out unsigned athletes, and every teammate signs separately | Indemnities → Controls |
| Versioning | Changing the wording publishes a new version, and everyone must sign again before their next booking | Edit indemnity → "Publish as a new version" |
| Annual re-sign | A signature expires 12 months after signing | Indemnities → Controls |
| Under-18s | A parent or guardian signs for the athlete (to be decided, see SPEC open decisions) | Not in prototype |

## 2. Detective controls: spot it quickly

- **The exception that should always be zero:** "booked without a current indemnity". It covers anyone with an upcoming booking whose signature is missing, out of date or expired. It shows on the Indemnities page and in Alerts, with actions to send the link or cancel the booking.
- **Coverage figures:** signed / live for members, recent drop-ins and race entrants.
- **Door refusals:** every refused check-in is logged with the reason, so repeat cases can be followed up.
- **Paper copy checks:** each month, a second person reviews a sample of paper uploads.
- **Monthly management pack:** includes coverage, exceptions and paper uploads for the month.

## 3. Corrective controls: fix it

- Unsigned people are chased automatically by WhatsApp and email on day 0, 2 and 5.
- Front desk can have the person sign on the tablet on the spot.
- Front desk can upload a signed paper copy. It needs the file, the date and version signed, the name of the staff member who checked it, and a tick confirming the name, signature, date and every page.

## 4. Evidence kept for every signature

Store this, and never edit it. A new wording means a new record.

- **What was agreed:**
  - the exact indemnity version, with a SHA-256 hash of its text;
  - the membership agreement version, if the signer is a member.
- **Who signed:**
  - the signer's name, and their email or phone number as verified by the one-time login code;
  - the drawn signature image.
- **How and when:**
  - date and time (Africa/Johannesburg);
  - IP address and device;
  - how it was signed (online, tablet or paper);
  - for paper, who checked it.
- **Details taken at signing:** the emergency contact name and number, and social media consent, which is optional and kept separately.
- **The signed copy:** a generated PDF of the signed document, kept in private storage.

Keep records for at least as long as a claim could still be brought after membership ends. Ask your attorney for the retention period, and include it in your POPIA privacy notice.

## 5. Membership agreements

Members accept the membership agreement in the same signing step as the indemnity. For fixed-term packages, the agreement sets out:

- the minimum term;
- how much notice cancellation needs;
- the cancellation penalty.

The Consumer Protection Act limits fixed-term consumer agreements: a consumer may cancel on 20 business days' notice, subject to a reasonable penalty. Have your attorney set the terms. The prototype records acceptance alongside the indemnity signature.

## 6. Reporting

**Indemnities → Download register (CSV)** exports every person with:

- their group and status;
- the version they signed;
- the signing date and method;
- who checked any paper copy.

Use it for insurers, audits or an incident review.
