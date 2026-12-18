# Hyrox BLCK

Members, classes, billing, sim races and indemnities for Hyrox BLCK, a Hyrox-format training facility and bi-monthly sim race in Kempton Park.

This repository holds:

- **A clickable prototype** of the organiser back office and the member zone, built as one static page. Every screen works on sample data. Use it as the visual and functional reference for the real build.
- **The product spec**, covering business rules, integrations and the indemnity risk controls.
- **A starting database schema** for the real build.

Nothing in the prototype charges money, sends messages or stores data. Changes reset when the page reloads.

## What's in the prototype

Open `prototype/index.html` in a browser, or open the Netlify site once it's connected.

| Area | Who uses it | What it covers |
| --- | --- | --- |
| Organiser view (`/`) | Owner, managers, front desk, coaches | Overview, members, PB wall, drop-ins, coaches & classes, debit order runs, race entries, indemnities, income report, billing oversight, alerts, prices & packages |
| Launch waitlist page (`/join`) | The public, during pre-launch marketing | Hyrox BLCK opening details and founding offer, waitlist sign-up, place in the queue, a personal referral link that moves people up the list, and tracked links per channel (`?utm_source=instagram`) |
| Member zone (`/member`) | Members | Login, book classes for the week, waitlists, sessions left on a package, calendar with an .ics export, pay outstanding invoices, PBs and official race results, song requests for the class playlist, indemnity and membership agreement |

All three views share the same data. A waitlist sign-up appears in Launch waitlist straight away, where you invite people in order and add them as members. A class a member books appears straight away in the organiser's timetable, class roster and "Latest class bookings".

## Repository layout

```
prototype/index.html          Clickable prototype (organiser view + member zone)
docs/SPEC.md                  Product spec: roles, modules, business rules, roadmap
docs/INTEGRATIONS.md          Paystack, Netcash DebiCheck, WhatsApp, email, Spotify, RFID, e-signing
docs/INDEMNITY-CONTROLS.md    How the system makes sure everyone has signed
docs/BUILD-PROMPTS.md         Phased build briefs for the Netlify agent or Claude Code
db/schema.ts                  Proposed Postgres schema (Drizzle ORM)
netlify.toml                  Netlify settings for the prototype
.env.example                  Every secret the real build needs, with no values
CLAUDE.md                     Context for AI coding assistants working in this repo
```

## Put it on GitHub

The folder you downloaded is already a git repository, with its first commit made.

**Option 1: GitHub Desktop (no command line)**

1. Unzip the download and keep the `hyrox-blck` folder somewhere permanent, such as Documents.
2. Install GitHub Desktop from desktop.github.com and sign in to your GitHub account.
3. Choose **File → Add local repository** and pick the `hyrox-blck` folder.
4. Click **Publish repository**. Keep the name `hyrox-blck`, leave **Keep this code private** ticked, and publish.

**Option 2: command line**

1. On github.com, create a new **private** repository called `hyrox-blck`. Don't add a README, licence or .gitignore, because the repo already has them.
2. In a terminal, from inside the unzipped `hyrox-blck` folder, run:

```bash
git remote add origin https://github.com/YOUR-USERNAME/hyrox-blck.git
git push -u origin main
```

## Connect Netlify to GitHub

Netlify then redeploys the prototype every time you push a change.

1. In Netlify, choose **Add new project → Import an existing project → GitHub**, and pick `hyrox-blck`.
2. Leave the build settings empty. `netlify.toml` already tells Netlify to publish the `prototype` folder.
3. Deploy. The organiser view is at the site's address, the member zone is at `/member` and the waitlist page is at `/join`.
4. Delete the earlier drag-and-drop prototype site so only one copy is online.

The site sends a `noindex` header so search engines don't list it, but anyone with the link can open it. Keep real member data out of the prototype.

## The race sign-up site

The public race site that the Netlify agent built (race page, register, organiser) lives in its own Netlify project. Connect it to GitHub from that project as a second private repository (for example `hyrox-blck-race-site`). The alternative is to move it into this repository under `apps/race-site` once its source is exported. The real build in `docs/BUILD-PROMPTS.md` assumes everything ends up in one codebase and one database.

## Next steps

Build the launch waitlist first (phase 0 in `docs/BUILD-PROMPTS.md`) so the campaign can start collecting sign-ups, then work through the remaining phases in order. Before taking real money or signatures:

- open a Paystack account (South Africa), and confirm Transfers is switched on for coach pay;
- open a debit order account with a DebiCheck provider such as Netcash, if members will pay by debit order rather than card;
- have an attorney review the indemnity and the membership agreement;
- confirm your music licensing for class playlists (see `docs/INTEGRATIONS.md`);
- confirm use of the HYROX name with HYROX, or race under a name of your own.
