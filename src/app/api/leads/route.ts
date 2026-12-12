import { after, NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { saveWebsiteLead, WebsiteLeadError } from "@/lib/website-leads";
import { alertWebsiteLead } from "@/lib/website-leads-alert";
import { clientAttributionSchema } from "@/lib/web/attribution";
import { clientIp, rateLimit, sha256 } from "@/lib/web/ratelimit";
import { sanityWriteClient } from "@/sanity/client";

/**
 * The pop-up shown before WhatsApp and Call buttons open: saves the name and number as a website lead
 * (shown on /dashboard) and alerts the team on Telegram. Never log names, numbers or bodies here.
 */

const bodySchema = z.object({
  source: z.enum(["whatsapp_popup", "call_popup"]),
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(10).max(20),
  service: z.enum(["package", "cab"]).optional(),
  packageName: z.string().trim().max(200).optional(),
  packageSlug: z.string().trim().max(200).optional(),
  page: z.string().trim().max(300).optional(),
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

  try {
    const result = await saveWebsiteLead(db, {
      kind: b.source === "call_popup" ? "call" : "whatsapp",
      name: b.name,
      phone: b.phone,
      service: b.service,
      packageName: b.packageName,
      packageSlug: b.packageSlug,
      page: b.page,
      ...a,
      landingPage: a.landingPage ?? b.page,
      eventId: b.eventId,
      ipHash: ip === "unknown" ? undefined : (await sha256(`hp:${ip}`)).slice(0, 32),
      userAgent: req.headers.get("user-agent")?.slice(0, 500) ?? undefined,
    });
    if (result.kind === "new") after(() => alertWebsiteLead(result.lead));
    // Short reference for the WhatsApp message, e.g. "W-3F9A2C".
    return NextResponse.json({ ok: true, ref: `W-${result.lead.id.slice(0, 6).toUpperCase()}` });
  } catch (err) {
    if (err instanceof WebsiteLeadError) return fail(400, "Please check your mobile number.");
    console.error("[/api/leads] database write failed:", err instanceof Error ? err.name : "unknown");
    // Don't lose the enquiry if the database is unreachable: keep a copy in Sanity.
    if (sanityWriteClient) {
      try {
        await sanityWriteClient.create({
          _type: "lead",
          name: b.name,
          number: b.phone.replace(/\D/g, "").slice(-10),
          message: [b.source === "call_popup" ? "Call" : "WhatsApp", b.packageName, b.page].filter(Boolean).join(" · ").slice(0, 200),
          submittedAt: new Date().toISOString(),
          status: "new",
        });
        return NextResponse.json({ ok: true, ref: null });
      } catch {
        console.error("[/api/leads] Sanity fallback failed too");
      }
    }
    return fail(500, "Something went wrong. Please call us.");
  }
}
