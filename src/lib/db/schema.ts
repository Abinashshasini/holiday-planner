// Holiday Planner — database schema (Drizzle, Postgres on Supabase).
// Changing this file? Run `npm run db:generate`, review the SQL in /drizzle, then `npm run db:migrate`.
// Row Level Security is on for every table with no policies: only the server (DATABASE_URL) can read or write.

import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * A visitor who left their name and number in the pop-up before tapping WhatsApp or Call.
 * Shown on /dashboard. Same number tapping again within a day bumps `repeat_count` instead of a new row.
 */
export const websiteLeads = pgTable(
  "website_leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastTapAt: timestamp("last_tap_at", { withTimezone: true }).notNull().defaultNow(),
    repeatCount: integer("repeat_count").notNull().default(0),
    kind: text("kind").notNull(), // "whatsapp" | "call"
    name: text("name").notNull(),
    phoneE164: text("phone_e164").notNull(),
    service: text("service"), // "package" | "cab"
    packageName: text("package_name"),
    packageSlug: text("package_slug"),
    page: text("page"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    utmTerm: text("utm_term"),
    utmContent: text("utm_content"),
    gclid: text("gclid"),
    fbclid: text("fbclid"),
    fbp: text("fbp"),
    fbc: text("fbc"),
    landingPage: text("landing_page"),
    referrer: text("referrer"),
    firstTouch: jsonb("first_touch").$type<Record<string, string>>(),
    eventId: text("event_id"),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
  },
  (t) => [
    index("website_leads_created_idx").on(t.createdAt),
    index("website_leads_phone_idx").on(t.phoneE164, t.lastTapAt),
    check("website_leads_kind_check", sql`${t.kind} in ('whatsapp', 'call')`),
  ],
).enableRLS();

/**
 * Every tap on a WhatsApp or Call button, and what happened next:
 * "lead" (left their number), "skipped" (tapped Skip) or "closed" (closed the pop-up).
 */
export const siteClicks = pgTable(
  "site_clicks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    type: text("type").notNull(), // "whatsapp" | "call"
    outcome: text("outcome").notNull(), // "lead" | "skipped" | "closed"
    page: text("page"),
    packageSlug: text("package_slug"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    gclid: text("gclid"),
    fbclid: text("fbclid"),
  },
  (t) => [
    index("site_clicks_created_idx").on(t.createdAt),
    check("site_clicks_type_check", sql`${t.type} in ('whatsapp', 'call')`),
    check("site_clicks_outcome_check", sql`${t.outcome} in ('lead', 'skipped', 'closed')`),
  ],
).enableRLS();
