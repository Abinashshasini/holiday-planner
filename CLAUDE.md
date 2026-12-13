# Holiday Planner — rules for Claude

This repo is the Holiday Planner website (https://www.holidayplanner.agency) plus a small admin dashboard.

- `PROJECT-SUMMARY.md` is partly out of date. Trust the code.
- The full lead CRM (playbooks, reps, statuses, Meta webhook) was dropped in Dec 2026. Don't bring it back unless asked.

## What the site does with leads

1. Every WhatsApp / Call button on the public site opens a pop-up asking for name + mobile
   (`src/components/site/Tracking.tsx`). "Continue" saves a lead; "Skip" goes straight to WhatsApp / the dialer.
   The trip form (`src/components/site/TripForm.tsx`) asks name + mobile (required) and optional trip details
   (month, adults, children, from city, hotel, message), then opens WhatsApp with them written in. It opens from
   the "Plan my trip" section (`PlanTrip.tsx`: after the 2nd homepage section, above the footer elsewhere), after
   3 seconds for ad visitors, and on exit intent. Automatic opens: once per visit, never once we have their number.
2. `POST /api/leads` → `website_leads` table (`src/lib/website-leads.ts`) → Telegram message to the team group
   (`src/lib/website-leads-alert.ts`, `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`). One row per number: a repeat updates it (trip details are kept if the new enquiry has none).
   Lead forms INSIDE ads (no website visit): `POST /api/leads/google` (Google Ads lead form webhook,
   `GOOGLE_LEAD_FORM_KEY`) and `POST /api/leads/meta` (Meta Lead Ads via Make.com, `META_LEADS_SECRET`),
   parsed in `src/lib/ad-form-leads.ts`; saved as kind "form", trigger "google_form"/"meta_form", de-duplicated by `external_id`.
3. `POST /api/click` → `site_clicks` table (`src/lib/clicks.ts`): every tap and its outcome (lead / skipped / closed).
4. `/dashboard` (Leads) and `/dashboard/clicks` show them. Login at `/dashboard/admin`.
5. GA4 and the Meta Pixel load only when `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_META_PIXEL_ID` are set (`src/components/site/Analytics.tsx`). No Google Tag Manager.

## Dashboard login

- Supabase Auth, email + password. Only emails in `ADMIN_EMAILS` get in (`src/lib/auth.ts`). Public sign-ups are off in Supabase;
  the admin login is created in Supabase → Authentication → Users.
- `src/proxy.ts` (Next 16's middleware) only refreshes the session and redirects; every dashboard page calls `requireAdmin()`.
- UI: shadcn/ui (new-york) in `src/components/dashboard/ui/**`, theme in `src/styles/crm-theme.css` (scoped to `.crm`).
  `npx shadcn@latest add <name>` installs there (see `components.json`). Never add shadcn's global base rules to `globals.css`.

## Database

- Schema: `src/lib/db/schema.ts` (two tables). App code imports `db` from `@/lib/db` (server only).
- Schema change: edit `schema.ts` → `npm run db:generate` → read the SQL in `/drizzle` → `npm run db:migrate`.
  Never edit a migration that has been applied; never run destructive SQL or `drizzle-kit push` on production.
- RLS is on for every table with no policies: only the server connection can read or write.

## Repo facts

- Next.js 16 (App Router), React 19, TypeScript strict, `@/*` → `src/*`, npm only.
- Tailwind CSS v4 (CSS-first `@theme` in `src/styles/site.css`). Public pages are server components; keep client JS small.
- Content: Sanity v5, Studio at `/studio`. Packages and "Website content" (car rates, reviews, FAQs) live there.
- Business phone, address and fixed text: `src/components/site/data.ts`.

## Rules

- Secrets are server-only: never `NEXT_PUBLIC_`. Never log names, phone numbers, tokens or request bodies.
- Public endpoints validate with Zod, are rate-limited (`src/lib/web/ratelimit.ts`) and return generic errors.
- Calls to outside services (Telegram) run inside `after()` and never fail the request.
- Phones are stored as E.164 via `src/lib/phone.ts`; times are UTC, shown in Asia/Kolkata.
- Before saying a task is done: `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` if routes or config changed.
