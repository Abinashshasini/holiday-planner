import { after, NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { saveWebsiteLead, WebsiteLeadError } from "@/lib/website-leads";
import { alertWebsiteLead } from "@/lib/website-leads-alert";
import { normalizeIndianPhone } from "@/lib/phone";
import { clientAttributionSchema } from "@/lib/web/attribution";
import { clientIp, rateLimit, sha256 } from "@/lib/web/ratelimit";

/**
 * Saves a website lead (shown on /dashboard) and alerts the team on Telegram. Called by:
 * - the pop-up before WhatsApp and Call buttons open (source whatsapp_popup / call_popup);
 * - the trip form (source trip_form), opened by the 3-second pop-up, the "leaving" pop-up or the
 *   "Plan my trip" section, with optional trip details.
 * Never log names, numbers or bodies here.
 */

const bodySchema = z.object({
  source: z.enum(["whatsapp_popup", "call_popup", "trip_form"]),
  trigger: z.enum(["tap", "timer", "exit", "rfi"]).optional(),
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(10).max(20),
  service: z.enum(["package", "cab"]).optional(),
  packageName: z.string().trim().max(200).optional(),
  packageSlug: z.string().trim().max(200).optional(),
  page: z.string().trim().max(300).optional(),
  travelMonth: z.string().trim().max(40).optional(),
  adults: z.number().int().min(0).max(99).optional(),
  children: z.number().int().min(0).max(99).optional(),
  fromCity: z.string().trim().max(80).optional(),
  hotel: z.string().trim().max(40).optional(),
  message: z.string().trim().max(1000).optional(),
  consent: z.literal(true),
  eventId: z.string().trim().max(100).optional(),
  attribution: clientAttributionSchema,
  website: z.string().max(0).optional(), // honeypot
});

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  if (!(await rateLimit(`leads:${ip}`, 5, 600))) return fail(429, "Too many requests. Please call us instead.");

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(400, "Please check your name and mobile number.");
  const b = parsed.data;
  const a = b.attribution ?? {};
  const trigger = b.trigger ?? (b.source === "trip_form" ? "rfi" : "tap");
  const trip = { travelMonth: b.travelMonth, adults: b.adults, children: b.children, fromCity: b.fromCity, hotel: b.hotel, message: b.message };

  try {
    const result = await saveWebsiteLead(db, {
      kind: b.source === "call_popup" ? "call" : "whatsapp",
      name: b.name,
      phone: b.phone,
      service: b.service,
      packageName: b.packageName,
      packageSlug: b.packageSlug,
      page: b.page,
      trigger,
      ...trip,
      ...a,
      landingPage: a.landingPage ?? b.page,
      eventId: b.eventId,
      ipHash: ip === "unknown" ? undefined : (await sha256(`hp:${ip}`)).slice(0, 32),
      userAgent: req.headers.get("user-agent")?.slice(0, 500) ?? undefined,
    });
    after(() => alertWebsiteLead(result.lead, result.kind === "repeat"));
    // Short reference for the WhatsApp message, e.g. "W-3F9A2C".
    return NextResponse.json({ ok: true, ref: `W-${result.lead.id.slice(0, 6).toUpperCase()}` });
  } catch (err) {
    if (err instanceof WebsiteLeadError) return fail(400, "Please check your mobile number.");
    console.error("[/api/leads] database write failed:", err instanceof Error ? err.name : "unknown");
    // Don't lose the enquiry if the database is unreachable: the Telegram alert still goes out.
    const now = new Date();
    const phoneE164 = normalizeIndianPhone(b.phone);
    if (phoneE164) {
      after(() =>
        alertWebsiteLead({
          id: "unsaved",
          createdAt: now,
          lastTapAt: now,
          repeatCount: 0,
          kind: b.source === "call_popup" ? "call" : "whatsapp",
          name: b.name,
          phoneE164,
          service: b.service ?? null,
          packageName: b.packageName ?? null,
          packageSlug: b.packageSlug ?? null,
          page: b.page ?? null,
          utmSource: a.utmSource ?? null,
          utmMedium: a.utmMedium ?? null,
          utmCampaign: a.utmCampaign ?? null,
          utmTerm: null,
          utmContent: null,
          gclid: a.gclid ?? null,
          fbclid: a.fbclid ?? null,
          fbp: null,
          fbc: null,
          landingPage: null,
          referrer: a.referrer ?? null,
          firstTouch: null,
          eventId: null,
          ipHash: null,
          userAgent: null,
          trigger,
          travelMonth: trip.travelMonth || null,
          adults: trip.adults ?? null,
          children: trip.children ?? null,
          fromCity: trip.fromCity || null,
          hotel: trip.hotel || null,
          message: trip.message || null,
          email: null,
          externalId: null,
        }),
      );
      return NextResponse.json({ ok: true, ref: null });
    }
    return fail(500, "Something went wrong. Please call us.");
  }
}
