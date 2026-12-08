# Holiday Planner CRM — implementation plan

Build the lead CRM inside this Next.js repo under `/admin`. Release 1 = 3 phases, about 3 weeks.
Rules for working: see `CLAUDE.md`. One task per session; tick the box and add a note when done.

## Decisions (already made)

- Main lead source today: Meta Instant Forms on Instagram (~200 leads/month). Meta also sends each lead to WhatsApp.
- Website WhatsApp buttons open a popup that asks for the mobile number, then open WhatsApp. "Skip" logs a click only.
- All reps can see and update all leads. The list defaults to "Mine". Every action is logged.
- Assignment: the active in-rotation rep with the fewest untouched New leads, skipping reps at the cap (setting, default 5).
- Outside business hours (setting, default 09:00–21:00 IST) there is no instant alert; the lead goes into the 09:30 IST digest.
- No deletes. Bad leads → Junk with a reason. Admin can anonymise a lead on request.
- Sales playbooks: admin-defined question lists and scripts, shown on a lead when its conditions match.
- One business phone/WhatsApp number everywhere, read from one place.
- Tour packages stay in Sanity. Leads move from Sanity to Postgres. (The old CRM Plan's "Release 2" package editor is not needed: Sanity Studio already does it.)

## What the repo has today (found 8 Dec 2026)

- Four different numbers hard-coded in about 25 places: 82492 62728 (`useWhatsApp`, floating call button, FAQ, contact), 98611 51591 (footer, package page, car booking, contact, JSON-LD), 79780 65576 (footer `wa.me`, services, contact, JSON-LD `sameAs`), 70083 45662 (`contact-details`).
- `/api/leads` saves only name, number and message to Sanity. The Get-in-touch form also sends `tripType`, `groupSize` and `preferredDate`, which are **dropped**.
- No Google tag, GTM or Meta Pixel in the code. `pushEvent()` exists but nothing loads GTM.
- Both `package-lock.json` and `yarn.lock` exist. `npm run lint` calls `next lint`, which Next.js 16 removed.
- `robots.ts` already disallows `/admin/`.

## Conventions

- Routes: pages in `src/app/admin/**`; APIs in `src/app/api/**`; server logic in `src/lib/**`.
- Shared lead pipeline: `src/lib/leads/create-lead.ts` is used by `/api/leads`, `/api/meta-leads`, CSV import and the manual-entry action.
- Channels: `meta_form`, `website_form`, `whatsapp`, `manual`.
- Statuses: `new`, `contacted`, `qualified`, `quotation_sent`, `negotiation`, `booked`, `lost`, `junk`.
- Ref codes: `HP-YYMM-NNNN` (for example `HP-2612-0042`), counter per month.
- Env vars live in `.env.local` (dev) and Vercel (prod); every new one is added to `.env.example`.

## Data model (Release 1)

| Table | Key fields |
| --- | --- |
| `profiles` | `id` (= auth user id), `name`, `email`, `phone`, `role` (admin, sales), `active`, `in_rotation`, `telegram_chat_id`, `last_assigned_at`, `created_at` |
| `leads` | `id`, `ref_code` (unique), `created_at`, `channel`, `found_via`, `name`, `phone_e164` (indexed), `email`, `package_slug`, `trip_type`, `group_size`, `travel_month`, `preferred_date`, `budget_range`, `message`, `form_answers` (jsonb), `status`, `assigned_to`, `next_follow_up_at`, `first_contacted_at`, `last_contacted_at`, `lost_reason`, `junk_reason`, `booking_value` (int ₹), `travel_date`, `duplicate_of`, `chat_received`, `consent_at`, `anonymised_at`, `updated_at` |
| `lead_attribution` | `lead_id` (pk/fk), `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `fbclid`, `fbp`, `fbc`, `landing_page`, `first_touch` (jsonb), `meta_lead_id` (unique), `meta_form_id`, `meta_ad_id`, `meta_adset_id`, `meta_campaign_id`, `meta_campaign_name`, `meta_ad_name`, `event_id`, `ip_hash`, `user_agent` |
| `lead_activity` | `id`, `lead_id`, `actor_id` (null = system), `type` (created, note, call, whatsapp, status, assign, follow_up, answer, duplicate, import, anonymise), `body`, `meta` (jsonb), `from_status`, `to_status`, `created_at` |
| `click_events` | `id`, `type` (whatsapp, call, whatsapp_popup_skip), `page`, `package_slug`, `attribution` (jsonb), `created_at` |
| `playbooks` | `id`, `name`, `conditions` (jsonb: channels[], statuses[], trip_types[], package_slugs[]), `position`, `active` |
| `playbook_items` | `id`, `playbook_id`, `position`, `kind` (question, section), `text`, `tip`, `answer_type` (text, choice, number, date), `options` (jsonb), `maps_to`, `required_for_status` |
| `lead_answers` | `lead_id`, `item_id`, `value`, `answered_by`, `answered_at` (pk: lead_id + item_id) |
| `settings` | single row: `business_phone`, `whatsapp_number`, `address`, `business_hours_start`, `business_hours_end`, `new_lead_cap`, `lost_reasons` (jsonb), `junk_reasons` (jsonb), `whatsapp_templates` (jsonb), `telegram_group_chat_id`, `updated_by`, `updated_at` |
| `ref_counters` | `month` (YYMM, pk), `last` |

RLS is enabled on every table with no policies (the app reaches the DB only through the server connection).

## Phase 0 — Prepare the repo

- [x] **T00 Repo hygiene.** Keep npm: delete `yarn.lock`. Replace the lint setup for Next.js 16 (flat `eslint.config.mjs` using `eslint-config-next`, script `"lint": "eslint ."`). Add scripts `typecheck` (`tsc --noEmit`) and `test` (`vitest run`). Install Vitest with a `vitest.config.ts` for `src/lib/**`. Add `.env.example` listing the existing Sanity vars. Fix the stale facts in `PROJECT-SUMMARY.md` (Tailwind v4; site URL holidayplanner.agency).
  Done when: `npm run typecheck`, `npm run lint`, `npm run test` (with one sample test) and `npm run build` all pass.
  _Note (8 Dec 2026):_ done; `eslint` pinned to ^9 (Next's plugins don't support v10); fixed 25 existing lint problems in site code (typed `any`s, navbar menu reset, footer `next/image`). Deferred: `/api/leads` still returns the internal error message (T18 rewrites it); 59 `npm audit` vulnerabilities not addressed.

- [ ] **T01 One source for contact numbers.** Create `src/config/contact.ts` exporting `BUSINESS_PHONE`, `WHATSAPP_NUMBER` (E.164 without `+` for `wa.me`) and display formats, plus helpers `telHref()` and `waHref(message)`. Replace every hard-coded number listed in "What the repo has today" (including JSON-LD in `layout.tsx` and `packages/[id]/page.tsx`), and make `useWhatsApp`, `OurServicesClient`, the footer, FAQ, contact page and both call buttons use the helpers. Use a placeholder constant until the owner confirms the single number; T17 later moves the source to the DB.
  Done when: searching `src/` for `82492`, `98611`, `79780`, `70083` finds only `src/config/contact.ts`.

## Phase 1 — Week 1: Meta leads flowing in

- [ ] **T02 Database setup.** Install `drizzle-orm`, `postgres`, `drizzle-kit`, `zod`, `server-only`. Add `drizzle.config.ts`, `src/lib/db/index.ts` (postgres-js client for the Supabase transaction pooler, `prepare: false`, one client per server instance) and `src/lib/db/schema.ts` with every table in "Data model", enums for channel and status, indexes on `leads(phone_e164, created_at)`, `leads(assigned_to, status)`, `leads(next_follow_up_at)`. Generate the first migration plus a SQL migration that enables RLS on all tables. Add `scripts/seed.ts` (settings row with defaults, lost and junk reasons). Use a separate Supabase project for development.
  Done when: migration applies cleanly to the dev project and the seed runs.

- [ ] **T03 Auth and admin shell.** Install `@supabase/ssr` and `@supabase/supabase-js`. Add `src/lib/supabase/server.ts`; `src/proxy.ts` that refreshes the session and redirects signed-out users on `/admin/*` (except `/admin/login`) to login; `src/lib/auth/index.ts` with `requireUser()`, `requireRole(role)`, `requireLeadAccess(leadId)` (all reps allowed for now). Build `/admin/login` (email + password), `src/app/admin/layout.tsx` with mobile bottom nav and desktop sidebar, and a sign-out action. Hide the public shell on `/admin` in `ConditionalShell.tsx`. Initialise shadcn/ui for Tailwind v4 with components under `src/components/admin/ui`. Add `scripts/create-admin.ts` to create the first admin user and profile.
  Done when: signed out, `/admin` redirects to login; signed in, the admin layout shows without the site navbar or floating buttons; a sales user calling an admin-only helper is refused.

- [ ] **T04 Phone and time helpers.** `src/lib/phone.ts` (`normalizeIndianPhone()` → E.164 or null, `formatPhone()` for display) with libphonenumber-js. `src/lib/time.ts` (IST formatting, `startOfTodayIST()`, `isWithinBusinessHours(date, settings)`, `businessHoursBetween(a, b, settings)`) with date-fns-tz.
  Done when: Vitest covers `98611 51591`, `+91-9861151591`, `09861151591`, `919861151591`, invalid input, and business-hour edges around 09:00 and 21:00 IST.

- [ ] **T05 Lead pipeline.** `src/lib/leads/create-lead.ts`: input schema (Zod), normalise phone, duplicate check (same `phone_e164` in last 30 days → link with `duplicate_of`, activity on the original, no new assignment), ref code from `ref_counters`, insert lead + attribution + `created` activity in one transaction, assignment via `src/lib/leads/assign.ts` (in the same transaction: `pg_advisory_xact_lock`, count untouched New per active in-rotation rep, skip reps at the cap, lowest count, ties by oldest `last_assigned_at`; if all are at the cap, assign the lowest and flag `overloaded`). Idempotent on `meta_lead_id`. Returns `{ lead, isDuplicate, overloaded }`.
  Done when: tests against the dev DB prove: duplicate within 30 days links; after 30 days creates new; two concurrent creates go to different reps; capped reps are skipped; same `meta_lead_id` twice creates one lead.

- [ ] **T06 Telegram alerts.** `src/lib/integrations/telegram.ts` (`sendTelegram(chatId, text)`; HTML parse mode; escape user text). `src/lib/leads/notify.ts`: inside business hours send the new-lead alert (name, channel, package, rep, link `/admin/leads/[id]`) to the group chat and the assigned rep; outside hours do nothing. Duplicate → "repeat enquiry" alert to the original rep. Overloaded → admin alert. Call it from routes with `after()`.
  Done when: unit test with a mocked `fetch` covers in-hours, out-of-hours and duplicate cases.

- [ ] **T07 Meta lead webhook.** `src/app/api/meta-leads/route.ts`. GET: answer `hub.challenge` when `hub.verify_token` matches. POST: read raw body, verify `X-Hub-Signature-256` with `META_APP_SECRET`, parse `entry[].changes[]` where `field === "leadgen"`, for each `leadgen_id` fetch `/{leadgen_id}?fields=created_time,field_data,ad_id,adset_id,campaign_id,form_id` with `META_SYSTEM_USER_TOKEN`, look up ad and campaign names (cache in memory per instance), map `field_data` (full_name, phone_number, email and custom questions → `form_answers`; map known questions to `travel_month`, `group_size`), then `createLead({ channel: "meta_form", … })` and notify with `after()`. Always return 200 quickly after the signature check, even if one lead fails (log to Sentry).
  Done when: a test with a signed sample payload creates the lead; a bad signature returns 401; Meta's Lead Ads Testing Tool lead shows up in the dev DB.

- [ ] **T08 Imports.** `/admin/leads/import` (admin only): upload a Meta Leads Center CSV, preview the first 10 mapped rows, then import through `createLead` (channel `meta_form`, keep the original created time, no Telegram alerts). Also `scripts/import-sanity-leads.ts`: copy existing Sanity `lead` documents into Postgres (channel `website_form`, status from Sanity: new → new, contacted → contacted, closed → lost with reason "other").
  Done when: importing the same CSV twice does not create duplicates (matched by `meta_lead_id`, or phone + created time).

- [ ] **T09 First working screens.** `/admin/leads` (simple list: newest first, Mine/All, status filter) and `/admin/leads/[id]` (details, status dropdown using a temporary direct update, add note, tap-to-call, WhatsApp link with a template, timeline). Enough for the team to start using the CRM; T11–T14 replace the temporary parts.
  Done when: a rep on a phone can open a new Meta lead, call, add a note and see it in the timeline.

- [ ] **T10 Nightly backup.** `.github/workflows/db-backup.yml`: nightly at 21:30 UTC (03:00 IST), `pg_dump` with `SUPABASE_DB_URL` (direct connection, not the pooler) from repo secrets, gzip, upload as a workflow artifact kept 14 days. Document a restore in `docs/crm/RESTORE.md`.
  Done when: a manual run succeeds and the restore steps are tested once on the dev project.

## Phase 2 — Week 2: daily work and website capture

- [ ] **T11 Status transitions.** `src/lib/leads/transitions.ts`: allowed moves (any open status → lost or junk; forward moves through the pipeline; admin can reopen lost or junk to contacted), required fields (lost_reason; junk_reason; booking_value > 0 and travel_date for booked; next_follow_up_at for every open status except new), side-effect list per transition (used by T22). Server action `changeStatus` uses it; replace T09's temporary update. Set `first_contacted_at` when leaving New.
  Done when: tests cover every allowed and refused move.

- [ ] **T12 Due today.** `/admin/today` (sales home): three sections — New not yet contacted (oldest first, badge when older than 1 business hour), overdue follow-ups, due later today (IST). Card per lead with Call and WhatsApp buttons. Admin sees all reps with a rep filter.
  Done when: seeded data shows each lead in the correct section around midnight IST.

- [ ] **T13 Leads list.** Filters in the URL (status, channel, rep, date range, campaign), search by name or phone (normalise digits first), 25 per page, Mine/All toggle, Junk hidden unless filtered. TanStack Table from `md`, cards below.

- [ ] **T14 Lead detail complete.** Call button logs `call` activity and, on return to the tab (`visibilitychange`), opens a sheet: Answered, No answer, Busy, Wrong number, plus quick follow-up times. WhatsApp button uses `settings.whatsapp_templates` with name, package and ref code. Edit trip details inline. Assign (any rep can reassign; logged). Lost, Booked, Junk dialogs driven by `transitions.ts`. "Chat received" toggle. Source card (read-only attribution).

- [ ] **T15 Manual lead entry.** `/admin/leads/new`: same fields as the website form plus required "How did they find us?" (`found_via`: google, meta, instagram, referral, walk_in, repeat_customer, other). Live duplicate check on phone blur ("This number enquired on 3 Dec → open lead"). Creates through `createLead` with channel `manual`.

- [ ] **T16 Team.** `/admin/team` (admin): list profiles; invite (Supabase admin `inviteUserByEmail` + profile row); set role, active, in rotation, Telegram chat id. Deactivating signs the user out (`auth.admin.signOut`) and blocks login in `requireUser()`.

- [ ] **T17 Settings and site contact.** `/admin/settings` (admin): phone, WhatsApp number, address, business hours, new-lead cap, lost and junk reasons, WhatsApp templates, Telegram group id. `src/lib/settings.ts` reads it with a cached function tagged `settings`; saving calls `revalidateTag("settings")`. Root layout passes contact details to a small client `ContactProvider`; `src/config/contact.ts` helpers read from it, keeping the T01 constants as fallback.
  Done when: changing the WhatsApp number in Settings updates the site's buttons without a deploy.

- [ ] **T18 Website lead capture.** `src/lib/attribution/client.ts`: on first load save UTM params, `gclid`, `fbclid`, landing page and referrer to localStorage (first touch kept, last touch updated); read `_fbp` / `_fbc` cookies at submit time. Rewrite `src/app/api/leads/route.ts` (keep the URL, the forms already post there) to: rate limit per IP with Upstash (5/minute), check a hidden honeypot field, validate with Zod (accept `name`, `number`, `message`, `tripType`, `groupSize`, `preferredDate`, `packageSlug`, `attribution`, `eventId`, `consent`), call `createLead` (channel `website_form`), notify with `after()`, and return `{ ok, ref }`. Update the Get-in-touch and Contact forms to send attribution, honeypot and `eventId`, and show a consent line under each form. Stop writing leads to Sanity.
  Done when: submitting each form creates a lead with trip type, group size and date saved, and UTMs from the landing URL attached.

- [ ] **T19 WhatsApp popup and click logging.** Change `useWhatsApp` so every WhatsApp button opens a popup first: "+91" phone field, optional name, "Continue to WhatsApp" and "Skip, just open WhatsApp". Continue → `POST /api/leads` with channel `whatsapp` (wait at most 1.5 s for the ref), then go to `wa.me` with the message plus "(Ref HP-…)". Use `window.location.href` on mobile. Skip → `navigator.sendBeacon("/api/click")`. Remember the phone in localStorage and skip the popup next time (still post the lead). Add `src/app/api/click/route.ts` (rate limited, Zod, saves `click_events`). Log every `tel:` click the same way.
  Done when: on a phone, both paths open WhatsApp, Continue creates a lead and Skip creates only a click event.

- [ ] **T20 Tracking scripts.** Load GTM (`NEXT_PUBLIC_GTM_ID`) and the Meta Pixel (`NEXT_PUBLIC_META_PIXEL_ID`) with `next/script` (`afterInteractive`), skipped on `/admin` and `/studio`. On a successful lead, push `generate_lead` to the dataLayer and fire Pixel `Lead` with the same `eventID` sent to the server. Document in `docs/crm/TRACKING.md` the GTM tags to create (GA4, Google Ads conversion on `generate_lead`, WhatsApp click).
  Done when: Meta Pixel Helper and GTM preview show the events on a test submission.

- [ ] **T21 Sales guide (simple).** `/admin/guide`: read-only page rendering active playbooks (sections and questions in order). Seed one playbook "First call" with 6–8 questions (travel month, group size, adults/children, hotel category, budget, pickup city, special needs). Full editor comes in T24.

## Phase 3 — Week 3: ad feedback, playbooks, launch

- [ ] **T22 Meta Conversions API.** `src/lib/integrations/meta-capi.ts`. Website leads: send `Lead` with `event_id`, hashed phone (SHA-256 of E.164 digits), `fbp`, `fbc`, client IP and user agent, `action_source: "website"`. Meta form leads on Qualified and Booked: send events with `user_data.lead_id = meta_lead_id`, `action_source: "system_generated"`, `custom_data: { event_source: "crm", lead_event_source: "Holiday Planner CRM" }`, event names `QualifiedLead` and `Purchase` (value in INR). Triggered from `transitions.ts` side effects via `after()`. Log each send as activity (`meta` jsonb with response id or error).
  Done when: events show in Events Manager → Test events using `META_TEST_EVENT_CODE`.

- [ ] **T23 Google offline conversions.** `/api/export/google-offline` (admin): CSV of booked leads with a gclid in Google Ads' click-conversion import format (Google Click ID, Conversion Name, Conversion Time with `+0530`, Conversion Value, Conversion Currency INR), optional date range. Button on `/admin/overview`. Note in the file: gclids older than 90 days are skipped.

- [ ] **T24 Playbooks.** `/admin/playbooks` (admin): create, reorder, activate playbooks; edit conditions (channels, statuses, trip types, package slugs from Sanity); add, reorder and edit items (question or section, tip, answer type, options, `maps_to`, `required_for_status`). On `/admin/leads/[id]`, a "Call guide" panel shows matching playbooks; answers save on change (`saveAnswer`), mapped answers update the lead field, every answer is logged; `transitions.ts` refuses a move while a required answer is missing and says which.

- [ ] **T25 Overview.** `/admin/overview`: week picker (IST, Monday start); totals (leads, % contacted within 1 business hour, % qualified, bookings, revenue); tables by channel, by campaign (UTM campaign or Meta campaign name) and by rep. Excludes junk and duplicates.

- [ ] **T26 Scheduled jobs.** `vercel.json` crons: `/api/cron/digest` at `0 4 * * *` (09:30 IST): per rep, overnight leads + follow-ups due today + overdue count; admin summary. `/api/cron/stale` hourly in business hours: New leads older than 24 business hours → admin alert. Both check `CRON_SECRET`.

- [ ] **T27 Privacy.** `anonymiseLead` (admin): blank name, phone, email, message, form answers and attribution identifiers; set `anonymised_at`; log it. Junk and Lost leads keep data. Consent text and `consent_at` on all website forms (T18) confirmed.

- [ ] **T28 Hardening and launch.** Sentry (`@sentry/nextjs`). `/api/health` (DB ping). Playwright tests: login, website form → lead visible, status to Booked with required fields. Security checks: signed-out access to every `/admin` route and server action refused; anon key cannot read any table; deactivated user blocked. Remove the `lead` type from Sanity Studio after the import is verified. Walk through the launch checklist below.

## Launch checklist

- [ ] Meta test lead, website form lead and WhatsApp popup lead each arrive with the right channel and attribution
- [ ] Telegram alert within 10 seconds in business hours; nothing at night; digest at 09:30 IST
- [ ] Every `/admin` page and action refuses signed-out users
- [ ] Backup ran last night; restore tested once
- [ ] UptimeRobot watching `/api/health`
- [ ] Each rep has logged in on their phone and worked one test lead end to end

## Environment variables

| Variable | Used by |
| --- | --- |
| `DATABASE_URL` | Drizzle (Supabase transaction pooler, port 6543) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Auth sessions (safe: RLS blocks all tables) |
| `SUPABASE_SERVICE_ROLE_KEY` | Invites and admin auth calls (server only) |
| `META_APP_SECRET`, `META_VERIFY_TOKEN`, `META_SYSTEM_USER_TOKEN` | Lead webhook |
| `META_DATASET_ID`, `META_CAPI_TOKEN`, `META_TEST_EVENT_CODE` | Conversions API |
| `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GTM_ID` | Browser tracking |
| `TELEGRAM_BOT_TOKEN` | Alerts |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits |
| `CRON_SECRET` | Cron routes |
| `SENTRY_DSN` | Errors |
| `NEXT_PUBLIC_SITE_URL` | Links in alerts |

## Owner setup needed before the matching task

- Before T01/T17: which number becomes the single business number.
- Before T03: Supabase prod + dev projects; Vercel env vars.
- Before T06: create the Telegram bot (BotFather), the team group, each rep's chat id.
- Before T07: Meta app, `leadgen` webhook subscription, System User token, Leads Access grant (see the Meta setup checklist in the build-plan doc).
- Before T18: Upstash Redis database (free).
- Before T20: GTM container and Meta Pixel ids.
