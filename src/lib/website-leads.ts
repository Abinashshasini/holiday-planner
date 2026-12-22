import "server-only";
import { and, desc, eq, gte, ilike, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { websiteLeads } from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";
import { normalizePhone } from "@/lib/phone";
import { istDayBounds } from "@/lib/time";

/**
 * Website leads: the name + number people leave before tapping WhatsApp or Call, or in the trip form
 * (with optional trip details). Shown on /dashboard.
 */

export type WebsiteLead = typeof websiteLeads.$inferSelect;


const text = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

export const websiteLeadInput = z.object({
  kind: z.enum(["whatsapp", "call", "form"]),
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(10).max(20),
  service: z.enum(["package", "cab"]).optional(),
  packageName: text(200),
  packageSlug: text(200),
  page: text(300),
  utmSource: text(200),
  utmMedium: text(200),
  utmCampaign: text(300),
  utmTerm: text(300),
  utmContent: text(300),
  gclid: text(500),
  fbclid: text(500),
  fbp: text(200),
  fbc: text(500),
  landingPage: text(1000),
  referrer: text(1000),
  firstTouch: z.record(z.string().max(40), z.string().max(1000)).optional(),
  eventId: text(100),
  ipHash: text(100),
  userAgent: text(500),
  trigger: z.enum(["tap", "timer", "exit", "rfi", "google_form", "meta_form"]).optional(),
  // A badly typed email shouldn't lose the lead: keep it only if it looks like an email.
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : undefined)),
  externalId: text(200),
  travelMonth: text(40),
  adults: z.number().int().min(0).max(99).optional(),
  children: z.number().int().min(0).max(99).optional(),
  fromCity: text(80),
  hotel: text(40),
  message: text(1000),
});

/** The trip-form fields: on a later tap without them, the earlier answers are kept. */
const TRIP_FIELDS = ["travelMonth", "adults", "children", "fromCity", "hotel", "message", "email", "externalId"] as const;
export type WebsiteLeadInput = z.input<typeof websiteLeadInput>;

export class WebsiteLeadError extends Error {}

/**
 * Saves a lead: one row per mobile number. When a known number taps again (any page, any day),
 * the same row is updated to what they are interested in NOW (kind, page, package/car) and
 * `repeat_count` goes up, so the Telegram alert and the dashboard always show the latest interest.
 * The ad that first brought them is kept unless this visit came from a new ad, and trip details
 * (month, people, city, hotel, message) are kept unless this enquiry gives new ones.
 */
export async function saveWebsiteLead(db: Db, raw: WebsiteLeadInput, now = new Date()): Promise<{ kind: "new" | "repeat" | "duplicate"; lead: WebsiteLead }> {
  const parsed = websiteLeadInput.safeParse(raw);
  if (!parsed.success) throw new WebsiteLeadError(parsed.error.issues[0]?.message ?? "Invalid lead");
  const { phone, ...rest } = parsed.data;
  const phoneE164 = normalizePhone(phone);
  if (!phoneE164) throw new WebsiteLeadError("Enter a valid 10-digit Indian mobile number");

  // An ad platform resending the same lead (same lead id): nothing to do.
  const { externalId } = rest;
  const sameLead = async () => (externalId ? (await db.select().from(websiteLeads).where(eq(websiteLeads.externalId, externalId)).limit(1))[0] : undefined);
  const first = await sameLead();
  if (first) return { kind: "duplicate", lead: first };

  const [known] = await db.select().from(websiteLeads).where(eq(websiteLeads.phoneE164, phoneE164)).orderBy(desc(websiteLeads.createdAt)).limit(1);
  if (known) {
    const fromNewAd = Boolean(rest.utmSource || rest.gclid || rest.fbclid || rest.trigger === "google_form" || rest.trigger === "meta_form");
    const [lead] = await db
      .update(websiteLeads)
      .set({
        repeatCount: sql`${websiteLeads.repeatCount} + 1`,
        lastTapAt: now,
        name: rest.name,
        // What they are looking at on this tap (cleared if this page has no package or car).
        kind: rest.kind,
        service: rest.service ?? null,
        packageName: rest.packageName ?? null,
        packageSlug: rest.packageSlug ?? null,
        page: rest.page ?? null,
        trigger: rest.trigger ?? "tap",
        ...Object.fromEntries(TRIP_FIELDS.filter((k) => rest[k] !== undefined).map((k) => [k, rest[k]])),
        ...(fromNewAd
          ? {
              utmSource: rest.utmSource ?? null,
              utmMedium: rest.utmMedium ?? null,
              utmCampaign: rest.utmCampaign ?? null,
              utmTerm: rest.utmTerm ?? null,
              utmContent: rest.utmContent ?? null,
              gclid: rest.gclid ?? null,
              fbclid: rest.fbclid ?? null,
            }
          : {}),
      })
      // Same lead delivered twice at once: only the first delivery may update the row (the second waits
      // for the row lock, then sees the lead id already there and updates nothing).
      .where(and(eq(websiteLeads.id, known.id), externalId ? sql`${websiteLeads.externalId} is distinct from ${externalId}` : undefined))
      .returning()
      .catch((err: unknown) => (isUniqueViolation(err) ? [] : Promise.reject(err)));
    if (lead) return { kind: "repeat", lead };
    const dup = await sameLead();
    if (dup) return { kind: "duplicate", lead: dup };
    throw new Error("Lead update matched no row");
  }
  try {
    const [lead] = await db
      .insert(websiteLeads)
      .values({ ...rest, trigger: rest.trigger ?? "tap", phoneE164, createdAt: now, lastTapAt: now })
      .returning();
    return { kind: "new", lead };
  } catch (err) {
    // Same lead delivered twice at once: the unique external_id index lets only one insert through.
    const dup = isUniqueViolation(err) ? await sameLead() : undefined;
    if (dup) return { kind: "duplicate", lead: dup };
    throw err;
  }
}

/** Postgres "unique_violation" (23505), whether the driver error is thrown as is or wrapped by Drizzle. */
function isUniqueViolation(err: unknown): boolean {
  for (let e = err, i = 0; e && typeof e === "object" && i < 3; e = (e as { cause?: unknown }).cause, i++) {
    if ((e as { code?: unknown }).code === "23505") return true;
  }
  return false;
}

/** A lead object that was NOT saved (database down), so the Telegram alert can still go out. */
export function unsavedLead(l: Pick<WebsiteLead, "kind" | "name" | "phoneE164"> & Partial<WebsiteLead>, now = new Date()): WebsiteLead {
  const blank = Object.fromEntries(Object.keys(websiteLeads).map((k) => [k, null])) as unknown as WebsiteLead;
  return { ...blank, id: "unsaved", createdAt: now, lastTapAt: now, repeatCount: 0, ...l };
}

export type LeadSource = "google" | "meta" | "other";
export type LeadFilters = { kind?: "whatsapp" | "call" | "form"; source?: LeadSource; range?: "today" | "7d" | "30d" | "all"; q?: string; page?: number };

// Both are never NULL (coalesce), so "not Google and not Meta" works for the "other" filter.
/** Leads that came from a Google ad (click id, utm_source=google, or a Google lead form). */
const fromGoogle = sql`(${websiteLeads.gclid} is not null or coalesce(lower(${websiteLeads.utmSource}), '') in ('google', 'googleads', 'adwords') or coalesce(${websiteLeads.trigger}, '') = 'google_form')`;
/** Leads that came from a Meta ad (Facebook/Instagram click id or utm, or a Meta lead form). */
const fromMeta = sql`(${websiteLeads.fbclid} is not null or coalesce(lower(${websiteLeads.utmSource}), '') in ('facebook', 'fb', 'instagram', 'ig', 'meta') or coalesce(${websiteLeads.trigger}, '') = 'meta_form')`;
export const PAGE_SIZE = 50;

function where(f: LeadFilters, now: Date): SQL | undefined {
  const parts: SQL[] = [];
  if (f.kind) parts.push(eq(websiteLeads.kind, f.kind));
  if (f.source === "google") parts.push(fromGoogle);
  if (f.source === "meta") parts.push(fromMeta);
  if (f.source === "other") parts.push(sql`not ${fromGoogle} and not ${fromMeta}`);
  if (f.range && f.range !== "all") parts.push(lt(websiteLeads.lastTapAt, new Date(now.getTime() + 60_000)));
  if (f.range === "today") parts.push(gte(websiteLeads.lastTapAt, istDayBounds(now).start));
  if (f.range === "7d") parts.push(gte(websiteLeads.lastTapAt, new Date(now.getTime() - 7 * 86_400_000)));
  if (f.range === "30d") parts.push(gte(websiteLeads.lastTapAt, new Date(now.getTime() - 30 * 86_400_000)));
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const like = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    parts.push(or(ilike(websiteLeads.name, like), ...(digits.length >= 3 ? [ilike(websiteLeads.phoneE164, `%${digits}%`)] : []))!);
  }
  return parts.length ? and(...parts) : undefined;
}

/** One page of leads, most recent tap first, plus the total that matches. Date filters use the latest tap. */
export async function listWebsiteLeads(db: Db, f: LeadFilters, now = new Date()): Promise<{ rows: WebsiteLead[]; total: number }> {
  const w = where(f, now);
  const page = Math.max(1, f.page ?? 1);
  const [rows, [{ count }]] = await Promise.all([
    db.select().from(websiteLeads).where(w).orderBy(desc(websiteLeads.lastTapAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(websiteLeads).where(w),
  ]);
  return { rows, total: count };
}

/** Every lead matching the filters (most recent tap first), for the Excel/Sheets download. Capped at 5,000. */
export async function exportWebsiteLeads(db: Db, f: Omit<LeadFilters, "page">, now = new Date()): Promise<WebsiteLead[]> {
  return db.select().from(websiteLeads).where(where(f, now)).orderBy(desc(websiteLeads.lastTapAt)).limit(5000);
}

/** The leads with these ids (for sharing a selection), most recent tap first. */
export async function getWebsiteLeads(db: Db, ids: string[]): Promise<WebsiteLead[]> {
  const clean = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 200);
  if (!clean.length) return [];
  return db.select().from(websiteLeads).where(inArray(websiteLeads.id, clean)).orderBy(desc(websiteLeads.lastTapAt));
}

/** Counts for the cards at the top of the dashboard. */
export async function leadStats(db: Db, now = new Date()) {
  // Raw SQL parameters must be strings for the production driver (postgres-js), so cast ISO text.
  const today = sql`${istDayBounds(now).start.toISOString()}::timestamptz`;
  const week = sql`${new Date(now.getTime() - 7 * 86_400_000).toISOString()}::timestamptz`;
  const [row] = await db
    .select({
      today: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${today})::int`,
      week: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week})::int`,
      weekWhatsapp: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${websiteLeads.kind} = 'whatsapp')::int`,
      weekCall: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${websiteLeads.kind} = 'call')::int`,
      weekFromAds: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and (${websiteLeads.utmSource} is not null or ${websiteLeads.gclid} is not null or ${websiteLeads.fbclid} is not null or ${websiteLeads.kind} = 'form'))::int`,
      weekGoogle: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${fromGoogle})::int`,
      weekMeta: sql<number>`count(*) filter (where ${websiteLeads.createdAt} >= ${week} and ${fromMeta})::int`,
      total: sql<number>`count(*)::int`,
    })
    .from(websiteLeads)
    .where(lt(websiteLeads.createdAt, new Date(now.getTime() + 60_000)));
  return row;
}

/** "Meta ad · gangasagar" / "Google ad" / "Instagram" / "Direct" — a short label for where the lead came from. */
export function sourceLabel(l: Pick<WebsiteLead, "utmSource" | "utmMedium" | "utmCampaign" | "gclid" | "fbclid" | "referrer"> & { trigger?: string | null }): string {
  const src = l.utmSource?.toLowerCase();
  let base: string;
  if (l.trigger === "google_form") base = "Google lead form";
  else if (l.trigger === "meta_form") base = "Meta lead form";
  else if (l.gclid || src === "google") base = l.utmMedium && /cpc|paid|ads?/.test(l.utmMedium) ? "Google ad" : l.gclid ? "Google ad" : "Google";
  else if (l.fbclid || src === "facebook" || src === "fb" || src === "instagram" || src === "ig" || src === "meta") base = l.utmMedium && /cpc|paid|ads?/.test(l.utmMedium) ? "Meta ad" : src === "instagram" || src === "ig" ? "Instagram" : "Facebook";
  else if (src) base = l.utmSource!;
  else if (l.referrer) {
    try {
      base = new URL(l.referrer).hostname.replace(/^www\./, "");
    } catch {
      base = "Other site";
    }
  } else base = "Direct / search";
  return l.utmCampaign ? `${base} · ${l.utmCampaign}` : base;
}
