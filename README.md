# Speaking CRM

Gabe Murfitt's outreach and booking CRM for **The CLEAR Experience**. It tracks schools,
businesses, churches and other organizations from first contact to booked event, sends
approved outreach from the speaking Gmail account, and collects inquiries from
gabemurfitt.com.

Live: https://gabemurfitt13.github.io/Speaking-CRM/ (sign-in required)

History and older release notes: `CHANGELOG.md`.

## What it does

| Area | What's there |
|---|---|
| **Pipeline** (home) | Opportunities by stage: Not contacted → Contacted → In conversation → Proposal sent → Awaiting decision, plus Booked, Not interested and Try next year. Drag a card or use its stage selector. |
| **Leads inbox** | Untouched and cold-emailed contacts, until they're promoted to opportunities. |
| **Activities & approvals** | Scheduled calls, emails, meetings and tasks, and outreach emails waiting for your approval. |
| **Contacts / Reports** | Contact list and the Command Center metrics: booked revenue, pipeline value, weekly first contacts and follow-ups, and the funnel. |
| **More tools** | Website inquiries, all contact records (about 6,500 seeded schools), districts, finance and map. |
| **Detail panel** | One organization's contacts, email history with Gmail links, notes, expected value and date, booking and workshop details, and approvals. |

The data model is **one current opportunity per organization**. It is not an accounting
system or a multi-event deal ledger.

## How email is sent

No email goes out without your approval. There are three paths:

1. **From the browser.** Sending from the app uses your own Gmail sign-in (Google Identity
   Services). Drafts are editable and require a send confirmation.
2. **The outreach worker** (`supabase/functions/outreach-queue-worker`). A server timer runs
   it every 2 minutes, and each run sends at most 2 **approved** queue rows through the
   connected Gmail account (`gmail-oauth`). It sends school follow-ups as replies in the
   original Gmail thread. Safety rules:
   - weekday sending window in Boise time, plus hourly and daily caps
   - holds for campus history, explicit district-wide restrictions, bounces and replies
   - a full Gmail duplicate check before every send
   - any failed or ambiguous live send **pauses the worker until you clear it by hand**
   - the worker's own README has the details; test changes with a **dry run first**
     (`select public.request_gmail_outreach_worker('dry_run',2);`)
3. **AI actions** (`prepare-ai-action` → `execute-ai-action`). The AI drafts a reply, pricing
   email or similar. You review it, and approving it sends through **Resend**. This path
   refuses school follow-ups, which must go through the Gmail worker and their original thread.

`send-email` is an older Resend function that nothing calls anymore. It is still deployed
and should be deleted in Supabase.

## Website inquiries

The WordPress plugin (`wordpress/clear-crm/`) signs each Contact Form 7 booking submission
(form 238) and posts it to the `website-inquiry` function. That function stores it in
`website_inquiries`. Inquiries can be answered, linked to an existing prospect, or marked spam
or trash (both reversible).

## Project layout

```
index.html                 small shell: loads everything below in order
src/app/*.jsx              React app source (edit these)
js/app.js                  GENERATED from src/app by `npm run build` (don't edit)
js/*.js, js/*.css          feature modules: persistence, sales workspace, command center,
                           inquiries, workflow, threaded follow-ups, outreach queue, startup
css/                       app and login styles
data/schools.js            seeded school directory
supabase/migrations/       database changes, named as applied (see supabase/MIGRATIONS.md)
supabase/archive/          old drafts: NEVER apply
supabase/functions/        server functions (worker, Gmail OAuth, AI actions, inquiries)
wordpress/clear-crm/       WordPress plugin for website inquiries
tests/                     automated tests and an isolated browser fixture
```

## Working on it

```bash
npm install            # once
npm run build          # after editing src/app/*.jsx: rebuilds js/app.js (commit it)
npm run check:build    # fails if js/app.js is out of date
npm test               # all automated tests
```

`js/app.js` is compiled with the same Babel settings the browser used to apply, so
behavior doesn't change. AI tools and editors should change `src/app/`, not `js/app.js`.

`tests/fixtures/sales-workspace.html` runs the pipeline UI on fictional data and never
touches production.

## Deploying

- **Web app:** merge to `main`. GitHub Pages publishes the repo root automatically.
- **Database:** see `supabase/MIGRATIONS.md`. Create every change as a migration file so the
  repo and the live database stay in agreement.
- **Functions:** deploy from `supabase/functions/<name>`. The outreach worker must be deployed
  with its sibling files (`worker.mjs`, `followups.mjs`, `../gmail-oauth/handler.mjs` and
  `js/threaded-followups.js`), never only its entrypoint.

## Secrets (never committed; this repo is public)

| Where | Secret |
|---|---|
| Supabase function secrets | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY` (optional `OPENAI_MODEL`), `RESEND_API_KEY`, `FROM_EMAIL` |
| `website-inquiry/private-config.ts` | HMAC signing key (git-ignored; see that function's README) |
| WordPress `private-config.php` | `CLEAR_CRM_SIGNING_KEY`, `CLEAR_CRM_ENDPOINT` |

All tables use row-level security scoped to the owner. The Supabase project is
`hoyilsqwbdkbxismiatf` ("CLEAR CRM").

## Known limits

- Editing the **same** organization on two devices at once is last-write-wins. Let one
  device finish syncing first.
- Email draft text isn't saved until it's sent or queued.
- A successful send from the API doesn't prove the email reached the inbox.
- If the Google Cloud app is still in "Testing" mode, the Gmail connection expires about
  every 7 days. That makes worker sends fail and pause until you reconnect at
  `/Speaking-CRM/gmail-connect.html`.
