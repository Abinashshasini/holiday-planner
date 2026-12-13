import "server-only";
import { z } from "zod";
import type { WebsiteLeadInput } from "./website-leads";

/**
 * Leads from lead forms INSIDE ads (the person never visits the website):
 * - Google Ads lead form assets post to /api/leads/google (Google's webhook format);
 * - Meta Lead Ads reach /api/leads/meta through Make.com (Make sends Meta's lead fields).
 * These turn each payload into a website lead. Pure, so they can be tested.
 */

const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : typeof v === "number" ? String(v) : "");

/** "Q: answer; Q2: answer" for the answers we have no column for. */
function extras(pairs: [string, string][]): string | undefined {
  const text = pairs
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
  return text ? text.slice(0, 1000) : undefined;
}

const nice = (id: string) => id.toLowerCase().replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/* ------------------------------- Google -------------------------------- */

export const googleLeadSchema = z.object({
  lead_id: z.string().max(200).optional(),
  user_column_data: z
    .array(z.object({ column_id: z.string().max(100).optional(), column_name: z.string().max(300).optional(), string_value: z.string().max(2000).optional() }))
    .max(100)
    .default([]),
  api_version: z.string().max(20).optional(),
  form_id: z.union([z.number(), z.string()]).optional(),
  campaign_id: z.union([z.number(), z.string()]).optional(),
  google_key: z.string().max(500).optional(),
  is_test: z.boolean().optional(),
  gcl_id: z.string().max(500).optional(),
});
export type GoogleLeadPayload = z.infer<typeof googleLeadSchema>;

/** Google's lead form webhook → our lead. Null if there's no phone number to call. */
export function leadFromGoogle(p: GoogleLeadPayload): WebsiteLeadInput | null {
  const col: Record<string, string> = {};
  const other: [string, string][] = [];
  const KNOWN = new Set(["FULL_NAME", "FIRST_NAME", "LAST_NAME", "PHONE_NUMBER", "PHONE_NUMBER_VERIFIED", "EMAIL", "CITY", "DEPARTURE_CITY", "DEPARTURE_DATE", "RETURN_DATE", "NUMBER_OF_TRAVELERS", "TRAVEL_ACCOMMODATION", "DESTINATION_CITY", "PRODUCT", "SERVICE"]);
  for (const c of p.user_column_data) {
    const id = (c.column_id ?? "").toUpperCase();
    const v = s(c.string_value, 1000);
    if (!v) continue;
    if (KNOWN.has(id)) col[id] = v;
    else other.push([s(c.column_name, 120) || nice(id || "answer"), v]);
  }
  const phone = col.PHONE_NUMBER || col.PHONE_NUMBER_VERIFIED;
  if (!phone) return null;
  const name = col.FULL_NAME || [col.FIRST_NAME, col.LAST_NAME].filter(Boolean).join(" ") || "Google lead";
  const travellers = col.NUMBER_OF_TRAVELERS ? Number.parseInt(col.NUMBER_OF_TRAVELERS.replace(/\D/g, ""), 10) : NaN;
  const dates = [col.DEPARTURE_DATE, col.RETURN_DATE ? `to ${col.RETURN_DATE}` : ""].filter(Boolean).join(" ");
  const want = col.DESTINATION_CITY ? `Trip to ${col.DESTINATION_CITY}` : col.PRODUCT || col.SERVICE;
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
    message: extras(other),
    utmSource: "google",
    utmMedium: "lead_form",
    utmCampaign: p.campaign_id != null ? `campaign ${p.campaign_id}` : undefined,
    gclid: p.gcl_id,
    externalId: p.lead_id ? `google:${p.lead_id}` : undefined,
  };
}

/* -------------------------------- Meta --------------------------------- */

/**
 * What Make.com sends (set up the HTTP module with these names). Either flat fields, or Meta's own
 * `field_data` list ([{ name: "full_name", values: ["…"] }, …]), or both.
 */
export const metaLeadSchema = z.object({
  leadId: z.union([z.string().max(200), z.number()]).optional(),
  name: z.string().max(200).optional(),
  phone: z.string().max(50).optional(),
  email: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  formName: z.string().max(300).optional(),
  campaignName: z.string().max(300).optional(),
  adsetName: z.string().max(300).optional(),
  adName: z.string().max(300).optional(),
  platform: z.string().max(40).optional(), // "fb" | "ig" | "facebook" | "instagram"
  answers: z.record(z.string().max(200), z.union([z.string().max(1000), z.number(), z.boolean()])).optional(),
  field_data: z
    .array(z.object({ name: z.string().max(200), values: z.array(z.union([z.string().max(1000), z.number()])).max(20).default([]) }))
    .max(100)
    .optional(),
});
export type MetaLeadPayload = z.infer<typeof metaLeadSchema>;

const META_FIELDS: Record<string, "name" | "first" | "last" | "phone" | "email" | "city"> = {
  full_name: "name",
  first_name: "first",
  last_name: "last",
  phone_number: "phone",
  phone: "phone",
  email: "email",
  city: "city",
};

/** Make.com's Meta lead → our lead. Null if there's no phone number to call. */
export function leadFromMeta(p: MetaLeadPayload): WebsiteLeadInput | null {
  const got: Partial<Record<"name" | "first" | "last" | "phone" | "email" | "city", string>> = {};
  const other: [string, string][] = [];
  for (const f of p.field_data ?? []) {
    const v = f.values.map((x) => s(x, 1000)).filter(Boolean).join(", ");
    const key = META_FIELDS[f.name.toLowerCase()];
    if (key) got[key] = v;
    else other.push([nice(f.name.replace(/\?$/, "")), v]);
  }
  for (const [k, v] of Object.entries(p.answers ?? {})) other.push([s(k, 120), s(String(v), 1000)]);

  const phone = s(p.phone) || got.phone;
  if (!phone) return null;
  const name = s(p.name, 60) || got.name || [got.first, got.last].filter(Boolean).join(" ") || "Meta lead";
  const platform = (p.platform ?? "").toLowerCase();
  return {
    kind: "form",
    trigger: "meta_form",
    name: name.length >= 2 ? name.slice(0, 60) : "Meta lead",
    phone,
    email: s(p.email, 200) || got.email,
    fromCity: (s(p.city, 80) || got.city)?.slice(0, 80) || undefined,
    packageName: s(p.formName, 200) || undefined,
    service: p.formName ? "package" : undefined,
    message: extras(other),
    utmSource: platform.startsWith("ig") || platform === "instagram" ? "instagram" : "facebook",
    utmMedium: "lead_form",
    utmCampaign: s(p.campaignName, 300) || undefined,
    utmTerm: s(p.adsetName, 300) || undefined,
    utmContent: s(p.adName, 300) || undefined,
    externalId: p.leadId != null && String(p.leadId) ? `meta:${p.leadId}` : undefined,
  };
}
