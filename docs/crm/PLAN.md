# Holiday Planner CRM — build plan

The CRM lives in this Next.js repo under `/admin`. The **UI is built** (shadcn/ui, running on demo data in
`src/components/admin/store.tsx`). This plan builds the backend in 8 steps and replaces the demo store
with the real database, one page at a time. About 3–4 weeks.

**Rule: one real lead flows end to end first (Step 4), then each part gets deeper.**

How to work: see `CLAUDE.md`. One step (or one numbered task) per Claude Code session. Tick the box and
add a one-line note under it when done.

## Decisions (already made)

- Main lead source: Meta Instant Forms on Instagram (~200 leads/month). Meta also sends each lead to WhatsApp.
- Website WhatsApp buttons open a popup asking for the mobile number, then open WhatsApp. "Skip" logs a click only.
- All reps can see and update all leads. Lists default to "Mine". Every action is logged.
- Assignment: the active in-rotation rep with the fewest untouched New leads, skipping reps at the cap (setting, default 5).
- Outside business hours (setting, default 09:00–21:00 IST) no instant alert; the lead goes into the 09:30 IST digest.
- No deletes. Bad leads → Junk with a reason. Admin can anonymise a lead on request.
- Sales playbooks: admin-defined question lists and scripts, shown on a lead when its conditions match.
- **Content stays in Sanity** (packages, reviews, and site contact settings: phone, WhatsApp, address, GST).
  **Operational data goes in Postgres** (leads, team, playbooks, CRM settings). No custom package editor.
- One business phone/WhatsApp number everywhere, read from Sanity `siteSettings`.
- Login: email + password (Supabase Auth). Two roles: **Admin** (everything, incl. Manage users) and **Sales**
  (leads, Due today, Add lead, guide, own numbers). The first admin is created with `npm run user:create`;
  after that admins add people in **Manage users** (`/admin/team`) with a temporary password that must be
  changed at first sign-in. Turning access off bans the login in Supabase. Public sign-ups are disabled.

## Where things stand (branch `devOne`, 8 Dec 2026)

- Done: T00 repo clean-up (npm only, ESLint flat config, Vitest) and the CRM UI on demo data (merged from `devTwo`):
  screens in `src/app/admin/**`, shadcn components in `src/components/admin/ui/**`, theme in `src/styles/crm-theme.css`.
- Done: Step 0 (accounts and keys) and Step 1 (database: schema, migrations, seed applied to the dev project).
- To clean up: delete the empty stubs `src/components/admin/{ui.tsx,AdminShell.tsx,LeadCard.tsx,LeadDetail.tsx}`.
- Website facts still true: four different phone numbers hard-coded in ~25 places; `/api/leads` saves to Sanity
  and drops `tripType`, `groupSize`, `preferredDate`; no GTM, Google tag or Meta Pixel installed.

## Conventions

- Pages `src/app/admin/**`; API routes `src/app/api/**`; server logic `src/lib/**` (`import "server-only"`).
- Every lead is created by `src/lib/leads/create-lead.ts` (used by `/api/leads`, `/api/meta-leads`, CSV import, manual entry).
- Every status change goes through `src/lib/leads/transitions.ts`. Nothing else writes `leads.status`.
- Every mutation writes a `lead_activity` row in the same transaction.
- Channels: `meta_form`, `website_form`, `whatsapp`, `manual`.
- Statuses: `new`, `contacted`, `qualified`, `quotation_sent`, `negotiation`, `booked`, `lost`, `junk`.
- Ref codes: `HP-YYMM-NNNN` (for example `HP-2612-0042`), counter per month.
- Phones stored as E.164 (`+91XXXXXXXXXX`). Times stored UTC, shown in IST. Money in integer rupees.
- Env vars in `.env.local` (dev) and Vercel (prod); every new one goes into `.env.example`.

## Data model

| Table | Key fields |
| --- | --- |
| `profiles` | `id` (= auth user id), `name`, `email`, `phone`, `role` (admin, sales), `active`, `in_rotation`, `telegram_chat_id`, `last_assigned_at`, `created_at` |
| `leads` | `id`, `ref_code` (unique), `created_at`, `channel`, `found_via`, `name`, `phone_e164` (indexed), `email`, `package_name`, `trip_type`, `group_size`, `travel_month`, `preferred_date`, `budget`, `hotel_category`, `pickup_city`, `message`, `form_answers` (jsonb), `status`, `assigned_to`, `next_follow_up_at`, `first_contacted_at`, `last_contacted_at`, `lost_reason`, `junk_reason`, `booking_value` (int ₹), `travel_date`, `duplicate_of`, `chat_received`, `consent_at`, `anonymised_at`, `updated_at` |
| `lead_attribution` | `lead_id` (pk/fk), `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `fbclid`, `fbp`, `fbc`, `landing_page`, `first_touch` (jsonb), `meta_lead_id` (unique), `meta_form_id`, `meta_ad_id`, `meta_adset_id`, `meta_campaign_id`, `meta_campaign_name`, `meta_ad_name`, `event_id`, `ip_hash`, `user_agent` |
| `lead_activity` | `id`, `lead_id`, `actor_id` (null = system), `type` (created, note, call, whatsapp, status, assign, follow_up, answer, duplicate, import, anonymise), `body`, `meta` (jsonb), `from_status`, `to_status`, `created_at` |
| `click_events` | `id`, `type` (whatsapp, call, whatsapp_popup_skip), `page`, `package_slug`, `attribution` (jsonb), `created_at` |
| `playbooks` | `id`, `name`, `conditions` (jsonb: channels[], statuses[], trip_types[]), `position`, `active` |
| `playbook_items` | `id`, `playbook_id`, `position`, `kind` (question, section), `text`, `tip`, `answer_type`, `options` (jsonb), `maps_to`, `required_for_status` |
| `lead_answers` | `lead_id`, `item_id`, `value`, `answered_by`, `answered_at` (pk: lead_id + item_id) |
| `crm_settings` | single row: `business_hours_start`, `business_hours_end`, `new_lead_cap`, `lost_reasons` (jsonb), `junk_reasons` (jsonb), `whatsapp_template`, `telegram_group_chat_id`, `updated_by`, `updated_at` |
| `ref_counters` | `month` (YYMM, pk), `last` |

The demo types in `src/components/admin/data.ts` (`Lead`, `Activity`, `Playbook`, `Rep`, `Settings`) match these
tables; keep the UI-facing types and map DB rows to them in `src/lib/leads/queries.ts`.
RLS is enabled on every table with no policies (the app reaches the DB only through the server connection).

## Demo store → real backend

Each demo function in `src/components/admin/store.tsx` becomes a server action in `src/app/admin/actions/*.ts`
that calls `src/lib/**`. Pages read with server-side queries instead of `useCrm()`.

| Demo (`store.tsx`) | Real |
| --- | --- |
| `leads`, `activities` | `getLeads(filters)`, `getLead(id)`, `getTimeline(id)` in `src/lib/leads/queries.ts` |
| `me`, `reps`, `setMe` | `requireUser()` session + `profiles`; remove the "view as" switch |
| `addLead` | `createLeadAction` → `createLead()` |
| `changeStatus` | `changeStatusAction` → `transitions.ts` |
| `updateLead` | `updateTripAction`, `assignLeadAction`, `setFollowUpAction`, `setChatReceivedAction` |
| `addActivity` | `addNoteAction`, `logCallAction`, `logWhatsAppAction` |
| `setAnswer` | `saveAnswerAction` |
| `saveReps` | `inviteUserAction`, `updateUserAction` (admin) |
| `saveSettings` | `updateCrmSettingsAction` (admin) |
| `savePlaybooks` | `savePlaybookAction`, `savePlaybookItemsAction` (admin) |

Server actions return `{ ok: true, data } | { ok: false, error }`; the UI shows errors with `toast.error`.

---

## Step 0 — Accounts and keys (owner + you, ~1 day) — DONE

- [x] **0.1** Supabase: two projects, `holiday-planner-dev` and `holiday-planner-prod` (Mumbai region).
- [x] **0.2** Vercel: not needed while developing locally. Vercel Pro is required only at launch (Step 8).
- [x] **0.3** Telegram: bot via BotFather, team group, each rep's chat id.
- [x] **0.4** Meta: app, `leadgen` webhook subscription, System User token, Leads Access grant, Dataset id + CAPI token (checklist in the build-plan doc).
- [x] **0.5** Upstash Redis (free) for rate limits.
- [x] **0.6** Owner confirms the single business phone/WhatsApp number.

Done when: every key is in `.env.local` and Vercel, and `.env.example` lists them all.

## Step 1 — Database (~1–2 days)

- [x] **1.1** Packages + `drizzle.config.ts` (migrations via `DATABASE_URL_MIGRATIONS`, session pooler 5432) +
  `src/lib/db/client.ts` (`createDb()` for scripts) + `src/lib/db/index.ts` (`db` for the app, `server-only`, pooled across hot reloads).
  Note: app uses `DATABASE_URL` (transaction pooler 6543, `prepare: false`).
- [x] **1.2** `src/lib/db/schema.ts`: 10 tables, 7 enums, indexes, and database-level checks (Lost needs a reason,
  Junk needs a reason, Booked needs value + travel date, booking value ≥ 0, one settings row, unique ref code,
  unique Meta lead id, case-insensitive unique profile email).
- [x] **1.3** `drizzle/0000_init.sql` (tables) + `drizzle/0001_rls_and_auth.sql` (RLS on all tables, `profiles.id` → `auth.users.id`).
  Verified on a throwaway Postgres: both apply, RLS on for all 10 tables, all checks reject bad rows, cascades work.
- [x] **1.4** `scripts/seed.ts` + `scripts/seed-data.ts`: settings row + 3 starter playbooks (13 items). Safe to run repeatedly.
- [x] **1.5** Migrations and seed applied to the Supabase dev project.

Done when: tables exist in the dev project and the seed runs twice without duplicating rows.

Commands: `npm run db:generate` (after schema changes) · `npm run db:migrate` · `npm run db:seed` · `npm run db:studio` · `npm run user:create`.

## Step 2 — Login and roles (~1–2 days) — DONE

- [x] **2.1** `@supabase/ssr` + `@supabase/supabase-js`. `src/lib/supabase/{env,server,admin,proxy}.ts`
  (server client reads the cookie; admin client uses `SUPABASE_SECRET_KEY`, server only).
- [x] **2.2** `src/proxy.ts` (matcher `/admin/:path*`): refreshes the session with `getClaims()`; signed-out → `/admin/login?next=…`;
  signed-in on the login page → `/admin/today`. `/admin/signout` clears a session with no CRM access.
- [x] **2.3** `src/lib/auth/index.ts`: `requireUser()` (no profile / inactive → signed out with reason; temporary password →
  `/admin/change-password`), `requireRole("admin")`, `requireLeadAccess()`, `getActionUser()` for server actions.
  Admin-only sections have a server `layout.tsx` calling `requireRole("admin")`: team, settings, playbooks, leads/import.
- [x] **2.4** Real login (`signInAction`), sign-out, change-password page; `npm run user:create` for the first admin.
  Migration `0002`: `profiles.must_change_password`.
- [x] **2.5** Signed-in profile drives the shell (name, role, menu); demo "view as" switch removed. Leads and other reps
  are still demo data until Step 5.
- [x] **2.6** Manage users (`/admin/team`, real data): add member (email, mobile, role) → temporary password + WhatsApp
  message to copy; change role; gets-leads switch; edit name/mobile/Telegram id; reset password; turn access off/on.
  Guards: can't turn off or demote yourself; can't remove the last active admin.
- [ ] **2.7** You: `npm run db:migrate`, disable public sign-ups in Supabase, `npm run user:create` for the owner, sign in,
  add one sales user and test their first login.

Done when: signed out → login page; admin sees Admin menu; sales user doesn't; a sales user opening an admin page is sent to Due today.

## Step 3 — Lead logic, no UI — DONE

All lead logic takes a `db: Db` (`src/lib/db/types.ts`) as its first argument: the app passes the real `db`, tests pass an
in-memory Postgres (PGlite) built from the real migrations (`src/lib/test/db.ts`). Run with `npm test`.

- [x] **3.1** `src/lib/phone.ts` and `src/lib/time.ts` (`istDay`, `istYearMonth`, `istAt`, `istDayBounds`, `isWithinBusinessHours`, `businessMinutesBetween`), with tests.
- [x] **3.2** `src/lib/leads/create-lead.ts`: Zod input, phone normalised, idempotent on `meta_lead_id` (`already_imported`), same phone within 30 days and still open/booked → `duplicate` activity on the original and no new lead; earlier lead Lost/Junk → new lead with `duplicate_of`. Ref code `HP-YYMM-NNNN` (IST month, atomic counter). Lead + attribution + `created`/`assign` activities in one transaction. Returns `{ kind: "created" | "duplicate" | "already_imported", lead, ... }`; callers send alerts from the result.
- [x] **3.3** `src/lib/leads/assign.ts`: `pg_advisory_xact_lock` inside the create transaction; pure `pickRep()` (fewest New leads, skip reps at the cap, ties by oldest `last_assigned_at`; all capped → lowest + `overloaded`; nobody in rotation → unassigned).
- [x] **3.4** `src/lib/leads/transitions.ts`: `allowedNext`, pure `checkTransition` (reasons from settings, booked value + travel date, future follow-up for open statuses, required call-guide answers, reopen clears reasons, `first_contacted_at`), `changeStatus` (row lock, lead + `status` activity together, returns side effects `report_qualified` / `report_booked` for Step 7).
- [x] **3.5** `src/lib/leads/queries.ts`: `getLeads` (status/rep/channel/campaign/date filters, phone-or-name search, sort, pagination), `getLead`, `getTimeline`, `getRelatedLeads`, `getToday` (fresh / overdue / due today in IST), `getOverview` (totals, by channel / campaign / rep, daily, lost reasons, contacted within 1 hour, median first-contact minutes), `getPlaybooksForLead`, `getTeam`.
- [x] **3.6** `src/lib/leads/mutations.ts`: `addNote`, `logCall` (answered on New → Contacted), `logWhatsApp`, `setFollowUp`, `reassignLead`, `setChatReceived`, `updateTripDetails`, `saveAnswer` (validates choices, fills the mapped lead field). Each writes its timeline entry in the same transaction.

Tests prove: duplicates are logged/linked, 30+ days creates new, Meta retries don't duplicate, capped and inactive reps are skipped,
refused moves are refused, required answers block Qualified. Note: PGlite has one connection, so two leads arriving at the
same instant can't be simulated in tests; the advisory lock is what guarantees they go to different reps.

## Step 4 — First real lead source: Meta (~2 days) — MILESTONE

- [ ] **4.1** `src/lib/integrations/telegram.ts` + `src/lib/leads/notify.ts`: new-lead alert to group + assigned rep inside business hours only; repeat-enquiry alert; overloaded alert to admin. Called with `after()`.
- [ ] **4.2** `src/app/api/meta-leads/route.ts`: GET verify challenge; POST verify `X-Hub-Signature-256` on the raw body, fetch each `leadgen_id` from the Graph API, look up campaign/ad names, map `field_data` (+ custom questions → `form_answers`, travel month, group size), `createLead({ channel: "meta_form" })`, notify. Always 200 after the signature check; log failures to Sentry.
- [ ] **4.3** Make `/admin/leads/import` real (server action, admin only), keeping Meta's created time, no alerts.
- [ ] **4.4** `scripts/import-sanity-leads.ts`: copy existing Sanity `lead` documents into Postgres.

Done when: a Lead Ads Testing Tool submission appears in the dev DB within seconds and pings Telegram.

## Step 5 — Connect the screens (~4–5 days)

Replace `useCrm()` page by page using the table "Demo store → real backend". Pages become server components
that query, with small client components for interactive parts. After each page, it works on real data.

- [ ] **5.1** Leads list (`leads-table.tsx` gets rows from the server; filters in the URL `searchParams`; server-side pagination).
- [ ] **5.2** Lead detail (all actions: note, call outcome, follow-up, assign, stage moves via `transitions.ts`, call-guide answers, trip edit, chat received).
- [ ] **5.3** Due today (`getToday`).
- [ ] **5.4** Add lead (`createLeadAction`, live duplicate check via a small server action).
- [ ] **5.5** Team (invite with Supabase `auth.admin.inviteUserByEmail`, roles, rotation, deactivate + sign out).
- [ ] **5.6** Settings (`crm_settings`).
- [ ] **5.7** Playbooks + Sales guide.
- [ ] **5.8** Overview (SQL aggregates; chart data from the server).
- [ ] **5.9** Delete `store.tsx`, the demo parts of `data.ts` (`DEMO_*`, `buildDemoData`) and the prototype banner/notes.

Done when: the team works only in the CRM, with no demo data anywhere.

## Step 6 — Website lead capture (~2 days)

- [ ] **6.1** Sanity `siteSettings` singleton (phone, WhatsApp, address, GST, Google review link). Create `src/config/contact.ts` helpers that read it; replace every hard-coded number (search `82492`, `98611`, `79780`, `70083`), including JSON-LD.
- [ ] **6.2** `src/lib/attribution/client.ts`: save UTMs, `gclid`, `fbclid`, landing page (first + last touch); read `_fbp`/`_fbc` at submit.
- [ ] **6.3** Rewrite `/api/leads` (same URL): Upstash rate limit, honeypot, Zod (accept `tripType`, `groupSize`, `preferredDate`, `packageSlug`, `attribution`, `eventId`, `consent`), `createLead({ channel: "website_form" })`, return `{ ok, ref }`. Stop writing leads to Sanity. Consent line under each form.
- [ ] **6.4** WhatsApp popup in `useWhatsApp` (phone first, "Skip" option, ref in message, remember phone) + `/api/click` for skipped and `tel:` clicks.
- [ ] **6.5** GTM + Meta Pixel via `next/script` (not on `/admin` or `/studio`); `generate_lead` + Pixel `Lead` with the same `eventId`.

Done when: a website test creates a lead with its campaign and trip details; Skip creates only a click event.

## Step 7 — Ad feedback and scheduled jobs (~2 days)

- [ ] **7.1** `src/lib/integrations/meta-capi.ts`: website `Lead` (hashed phone, `fbp`, `fbc`, `event_id`); form leads `QualifiedLead` and `Purchase` (value INR) with `lead_id`, `action_source: "system_generated"`, `event_source: "crm"`. Triggered from `transitions.ts` side effects via `after()`; logged as activity.
- [ ] **7.2** `/api/export/google-offline` (admin): booked leads with gclid in Google's click-conversion CSV format; skip gclids older than 90 days.
- [ ] **7.3** `vercel.json` crons: `/api/cron/digest` at `0 4 * * *` (09:30 IST); `/api/cron/stale` hourly in business hours. Both check `CRON_SECRET`.

Done when: events show in Meta Events Manager → Test events; the digest arrives at 9:30 IST.

## Step 8 — Hardening and launch (~2 days)

- [ ] **8.1** Nightly `pg_dump` GitHub Action (direct connection, 14-day artifacts) + `docs/crm/RESTORE.md`; test one restore.
- [ ] **8.2** Sentry (`@sentry/nextjs`), `/api/health`, UptimeRobot.
- [ ] **8.3** Anonymise action (admin) for data-removal requests.
- [ ] **8.4** Playwright: login; website form → lead visible; move to Booked with required fields. Security: every `/admin` route and action refuses signed-out users; anon key can't read any table; deactivated user blocked.
- [ ] **8.5** Apply migrations to prod, switch Vercel to prod keys, deploy, remove the Sanity `lead` type, train the team (30 min, on their phones).

## Launch checklist

- [ ] Meta test lead, website form lead and WhatsApp popup lead each arrive with the right channel and attribution
- [ ] Telegram alert within 10 seconds in business hours; nothing at night; digest at 09:30 IST
- [ ] Every `/admin` page and action refuses signed-out users
- [ ] Backup ran last night; restore tested once
- [ ] Each rep has logged in on their phone and worked one test lead end to end

## After launch

- Release 1.5: WhatsApp Cloud API (every inbound chat becomes/updates a lead; check Meta's coexistence option first); Click-to-WhatsApp ads with `ctwa_clid`.
- Sanity content upgrades: `review` type (approve/hide, package tag), package 3★/4★/5★ tiers, Gangasagar/Kolkata packages, `revalidateTag` per document type.
- Release 3: ad spend import → cost per booking on Overview.

## Environment variables

| Variable | Used by |
| --- | --- |
| `DATABASE_URL` | App queries (Supabase transaction pooler, port 6543) |
| `DATABASE_URL_MIGRATIONS` | `drizzle-kit migrate` (Supabase session pooler, port 5432) |
| `SUPABASE_DB_URL` | Backups (direct connection) — GitHub secret only |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Auth sessions (publishable key, safe in the browser: RLS blocks all tables) |
| `SUPABASE_SECRET_KEY` | Invites and admin auth calls (secret key, server only) |
| `META_APP_SECRET`, `META_VERIFY_TOKEN`, `META_SYSTEM_USER_TOKEN` | Lead webhook |
| `META_DATASET_ID`, `META_CAPI_TOKEN`, `META_TEST_EVENT_CODE` | Conversions API |
| `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GTM_ID` | Browser tracking |
| `TELEGRAM_BOT_TOKEN` | Alerts |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits |
| `CRON_SECRET` | Cron routes |
| `SENTRY_DSN` | Errors |
| `NEXT_PUBLIC_SITE_URL` | Links in alerts |
