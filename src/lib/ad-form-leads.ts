import "server-only";
import { z } from "zod";
import type { WebsiteLeadInput } from "./website-leads";

/**
 * Leads from lead forms INSIDE ads (the person never visits the website):
 * - Google Ads lead form assets post to /api/leads/google (Google's webhook format);
 * - Meta Lead Ads reach /api/leads/meta through Make.com (Make sends Meta's lead fields).
 * These turn each payload into a website lead. Pure, so they can be tested.
 *
 * The schemas are lenient on purpose: a 400 is never retried, so the lead would be lost. Empty fields
 * (Make sends null) are ignored and over-long text is cut, instead of refusing the whole lead.
 */

const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");

/** Optional text or number (Make sends null for an empty field, ids may come as numbers): trimmed and cut to `max`. */
const opt = (max: number) =>
  z
    .union([z.string(), z.number(), z.boolean(), z.null()])
    .optional()
    .transform((v) => (v == null ? undefined : String(v).trim().slice(0, max) || undefined));

/** One form answer: text, a number, or several choices. */
const answer = z
  .union([z.string(), z.number(), z.boolean(), z.null(), z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).max(50)])
  .optional()
  .transform((v) => (Array.isArray(v) ? v : [v]).map((x) => (x == null ? "" : String(x).trim().slice(0, 1000))).filter(Boolean).join(", "));

/** "Q: answer; Q2: answer" for the answers we have no column for. */
function extras(pairs: [string, string][]): string | undefined {
  const text = pairs
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
  return text ? text.slice(0, 1000) : undefined;
}

const nice = (id: string) => id.toLowerCase().replace(/_/g, " ").replace(/\?$/, "").replace(/^./, (c) => c.toUpperCase());

/**
 * Is this the question about which package or place they want? ("Which package?", "Destination",
 * "Tour package", "Interested destination", "Where do you want to go?"). Not "Travelling from", dates,
 * budget or how many people.
 */
export function isPackageQuestion(question: string): boolean {
  const q = question.replace(/_/g, " ");
  return /package|destination|tour|trip to|place|where .*\b(go|visit)\b/i.test(q) && !/\bfrom\b|start|depart|date|when|month|budget|people|person|adult|child|member/i.test(q);
}

/** Takes the first answer to a package question out of the answers; the rest stay for the note. */
function splitPackage(answers: [string, string][]): { packageName?: string; other: [string, string][] } {
  const i = answers.findIndex(([q, v]) => v && isPackageQuestion(q));
  if (i < 0) return { other: answers };
  return { packageName: answers[i][1].slice(0, 200), other: answers.filter((_, j) => j !== i) };
}

/* ------------------------------- Google -------------------------------- */

export const googleLeadSchema = z.object({
  lead_id: opt(150),
  user_column_data: z
    .array(z.object({ column_id: opt(100), column_name: opt(300), string_value: opt(2000) }))
    .max(200)
    .nullish()
    .transform((v) => v ?? []),
  api_version: opt(20),
  form_id: opt(100),
  campaign_id: opt(100),
  google_key: z.string().max(500).nullish(),
  is_test: z.boolean().nullish(),
  gcl_id: opt(500),
});
export type GoogleLeadPayload = z.infer<typeof googleLeadSchema>;

/** Google's lead form webhook → our lead. Null if there's no phone number to call. */
export function leadFromGoogle(p: GoogleLeadPayload): WebsiteLeadInput | null {
  const col: Record<string, string> = {};
  const answers: [string, string][] = [];
  const KNOWN = new Set(["FULL_NAME", "FIRST_NAME", "LAST_NAME", "PHONE_NUMBER", "PHONE_NUMBER_VERIFIED", "EMAIL", "CITY", "DEPARTURE_CITY", "DEPARTURE_DATE", "RETURN_DATE", "NUMBER_OF_TRAVELERS", "TRAVEL_ACCOMMODATION", "DESTINATION_CITY", "PRODUCT", "SERVICE"]);
  for (const c of p.user_column_data) {
    const id = (c.column_id ?? "").toUpperCase();
    const v = s(c.string_value, 1000);
    if (!v) continue;
    if (KNOWN.has(id)) col[id] = v;
    else answers.push([s(c.column_name, 120) || nice(id || "answer"), v]);
  }
  const phone = col.PHONE_NUMBER || col.PHONE_NUMBER_VERIFIED;
  if (!phone) return null;
  const name = col.FULL_NAME || [col.FIRST_NAME, col.LAST_NAME].filter(Boolean).join(" ") || "Google lead";
  const travellers = col.NUMBER_OF_TRAVELERS ? Number.parseInt(col.NUMBER_OF_TRAVELERS.replace(/\D/g, ""), 10) : NaN;
  const dates = [col.DEPARTURE_DATE, col.RETURN_DATE ? `to ${col.RETURN_DATE}` : ""].filter(Boolean).join(" ");
  // What they asked for: Google's own destination/product questions, else our custom "Which package?" question.
  const { packageName: asked, other } = splitPackage(answers);
  const want = col.DESTINATION_CITY ? `Trip to ${col.DESTINATION_CITY}` : col.PRODUCT || col.SERVICE || asked;
  return {
    kind: "form",
    trigger: "google_form",
    name: name.length >= 2 ? name.slice(0, 60) : "Google lead",
    phone,
    email: col.EMAIL,
    packageName: want?.slice(0, 200),
    service: want ? "package" : undefined,
    travelMonth: dates ? dates.slice(0, 40) : undefined,
    adults: Number.isFinite(travellers) ? Math.min(travellers, 99) : undefined,
    fromCity: (col.DEPARTURE_CITY || col.CITY)?.slice(0, 80),
    hotel: col.TRAVEL_ACCOMMODATION?.slice(0, 40),
    message: extras(want === asked ? other : answers),
    utmSource: "google",
    utmMedium: "lead_form",
    utmCampaign: p.campaign_id ? `campaign ${p.campaign_id}` : undefined,
    gclid: p.gcl_id,
    externalId: p.lead_id ? `google:${p.lead_id}` : undefined,
  };
}

/* -------------------------------- Meta --------------------------------- */

/**
 * What Make.com sends (set up the HTTP module with these names). Either flat fields, or Meta's own
 * `field_data` list ([{ name: "full_name", values: ["…"] }, …]), or both. Other fields are ignored.
 * `formName` is only shown in the note: it is NOT taken as the package (form names are internal labels).
 */
export const metaLeadSchema = z.object({
  leadId: opt(150),
  name: opt(200),
  phone: opt(50),
  email: opt(200),
  city: opt(100),
  formName: opt(300),
  campaignName: opt(300),
  adsetName: opt(300),
  adName: opt(300),
  platform: opt(40), // "fb" | "ig" | "facebook" | "instagram"
  answers: z.record(z.string(), answer).nullish(),
  field_data: z
    .array(z.object({ name: opt(200), values: answer }))
    .max(200)
    .nullish(),
});
export type MetaLeadPayload = z.infer<typeof metaLeadSchema>;

const META_FIELDS: Record<string, "name" | "first" | "last" | "phone" | "email" | "city"> = {
  full_name: "name",
  first_name: "first",
  last_name: "last",
  phone_number: "phone",
  phone: "phone",
  mobile_number: "phone",
  whatsapp_number: "phone",
  email: "email",
  city: "city",
};

/** Make.com's Meta lead → our lead. Null if there's no phone number to call. */
export function leadFromMeta(p: MetaLeadPayload): WebsiteLeadInput | null {
  const got: Partial<Record<"name" | "first" | "last" | "phone" | "email" | "city", string>> = {};
  const answers: [string, string][] = [];
  for (const f of p.field_data ?? []) {
    if (!f.name || !f.values) continue;
    const key = META_FIELDS[f.name.toLowerCase()];
    if (key) got[key] = f.values;
    else answers.push([nice(f.name), f.values]);
  }
  for (const [k, v] of Object.entries(p.answers ?? {}).slice(0, 100)) answers.push([s(k, 120), v]);

  const phone = p.phone || got.phone;
  if (!phone) return null;
  const name = s(p.name, 60) || got.name || [got.first, got.last].filter(Boolean).join(" ") || "Meta lead";
  const platform = (p.platform ?? "").toLowerCase();
  const { packageName, other } = splitPackage(answers);
  if (p.formName) other.push(["Form", p.formName]);
  return {
    kind: "form",
    trigger: "meta_form",
    name: name.length >= 2 ? name.slice(0, 60) : "Meta lead",
    phone,
    email: p.email || got.email,
    fromCity: (p.city || got.city)?.slice(0, 80) || undefined,
    packageName,
    service: packageName ? "package" : undefined,
    message: extras(other),
    utmSource: platform.startsWith("ig") || platform.startsWith("insta") ? "instagram" : "facebook",
    utmMedium: "lead_form",
    utmCampaign: p.campaignName,
    utmTerm: p.adsetName,
    utmContent: p.adName,
    externalId: p.leadId ? `meta:${p.leadId}` : undefined,
  };
}
