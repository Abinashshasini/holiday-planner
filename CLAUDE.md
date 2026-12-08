# Holiday Planner — rules for Claude

This repo is the Holiday Planner website (https://www.holidayplanner.agency) and, from now on, the lead CRM under `/admin`.

- CRM plan and task list: `docs/crm/PLAN.md`. Work on ONE task at a time, in order.
- `PROJECT-SUMMARY.md` is partly out of date (it says "no Tailwind"; the site uses Tailwind v4). Trust the code.

## How to work on a task

1. Read the task in `docs/crm/PLAN.md` plus its "Conventions" and "Data model" sections.
2. Look at the files the task names before changing anything. Then propose a short plan (files to add/change) and wait for approval.
3. Stay inside the task's scope. Don't restyle or refactor the public website unless the task says so.
4. Before saying a task is done, run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` if routes or config changed. Fix failures. Never delete or skip tests to make them pass.
5. Tick the task's checkbox in `docs/crm/PLAN.md` and add a one-line note under it: what was built and anything deferred.
6. Suggest a commit message in the form `crm(T07): meta lead webhook`.

## Repo facts

- Next.js 16 (App Router), React 19, TypeScript strict, `src/` directory, import alias `@/*` → `src/*`
- Package manager: npm (`package-lock.json`). Don't use yarn or pnpm.
- Styling: Tailwind CSS v4 (CSS-first config in `src/app/globals.css` with `@theme`; there is no `tailwind.config.js`). Framer Motion on the public site.
- Content CMS: Sanity v5, embedded Studio at `/studio`, client in `src/sanity/`. Tour packages STAY in Sanity. Leads move OUT of Sanity into Postgres.
- Next.js 16 renamed `middleware.ts` to `proxy.ts` (exported function `proxy`). Use `proxy.ts`.
- `next lint` no longer exists in Next.js 16; lint runs through the ESLint CLI with a flat config.
- The public site shell (navbar, footer, floating WhatsApp and Call buttons) is `src/components/ConditionalShell.tsx`. Admin pages must not show it.
- All site WhatsApp buttons go through `src/hooks/useWhatsApp.ts`, but a few components build `wa.me` / `tel:` links themselves. Business numbers must come from one place (see T01).

## CRM stack

- Supabase Postgres + Supabase Auth (`@supabase/ssr`), Drizzle ORM + drizzle-kit, Zod
- shadcn/ui (Tailwind v4 mode), TanStack Table, react-hook-form, lucide-react icons in admin
- libphonenumber-js, date-fns + date-fns-tz, @upstash/ratelimit + @upstash/redis
- Telegram Bot API (plain `fetch`), Vercel Cron, Sentry
- Tests: Vitest for `src/lib/**`; Playwright for a few end-to-end flows

## Security rules (non-negotiable)

- The browser never queries the database. All data access is server-side through Drizzle (`src/lib/db`).
- Every server action and admin route handler starts with `requireUser()`, `requireRole()` or `requireLeadAccess()` from `src/lib/auth`. `proxy.ts` only refreshes sessions and redirects; it is not the security check.
- Secrets are server-only: never `NEXT_PUBLIC_`. Never log phone numbers, names, tokens or full request bodies.
- Public endpoints (`/api/leads`, `/api/click`, `/api/meta-leads`) validate with Zod, are rate-limited, and return generic errors (no internal messages).
- The Meta webhook signature (`X-Hub-Signature-256`) is checked against the RAW body (`await req.text()`) with `crypto.timingSafeEqual`.
- Cron routes require `Authorization: Bearer ${CRON_SECRET}`.
- Never run destructive SQL or `drizzle-kit push` against production. Schema changes: `drizzle-kit generate`, review the SQL, then `drizzle-kit migrate`. Development uses a separate Supabase project.

## Code conventions

- Server-only code in `src/lib/**`, with `import "server-only"` at the top of files that touch the DB or secrets.
- Admin UI in `src/app/admin/**` and `src/components/admin/**`. shadcn components go in `src/components/admin/ui/**` so they don't mix with the site's components.
- Every lead is created through `src/lib/leads/create-lead.ts`. Every status change goes through `src/lib/leads/transitions.ts`. Nothing else writes `leads.status`.
- Every mutation writes a `lead_activity` row in the SAME transaction.
- Phone numbers are stored only as E.164 (`+91XXXXXXXXXX`), produced by `src/lib/phone.ts`.
- Time is stored as UTC `timestamptz` and shown and grouped in `Asia/Kolkata` through `src/lib/time.ts`.
- Calls to outside services (Telegram, Meta, Google) run inside `after()` from `next/server`, are wrapped in try/catch, and report failures to Sentry. They must never fail the request.
- Server actions return `{ ok: true, data } | { ok: false, error: string }` and don't throw to the client.
- Admin UI is mobile-first (sales use phones): cards below `md`, tables from `md` up.
- Money is integer rupees. No floats for money.
