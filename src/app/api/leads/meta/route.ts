import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { leadFromMeta, metaLeadSchema } from "@/lib/ad-form-leads";
import { saveAdFormLead } from "@/lib/ad-form-save";
import { clientIp, rateLimit } from "@/lib/web/ratelimit";
import { sameSecret } from "@/lib/web/secret";

/**
 * Meta (Facebook/Instagram) Lead Ads, delivered by a Make.com scenario:
 * "Facebook Lead Ads → Watch new leads" → "HTTP → Make a request" POST to
 * https://holidayplanner.agency/api/leads/meta with header "Authorization: Bearer <META_LEADS_SECRET>"
 * and a JSON body (see metaLeadSchema: leadId, name, phone, email, city, formName, campaignName,
 * adsetName, adName, platform, answers, or Meta's own field_data). Answers 200 { ok, duplicate },
 * 400 for a lead that can't be saved (no retry), 503 when the database is down (retry it).
 * Never log names, numbers or bodies here.
 */
export async function POST(req: NextRequest) {
  if (!(await rateLimit(`meta-leads:${clientIp(req.headers)}`, 120, 60))) return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });

  const secret = process.env.META_LEADS_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });
  const auth = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? req.headers.get("x-webhook-secret");
  if (!sameSecret(auth, secret)) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const parsed = metaLeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });

  const lead = leadFromMeta(parsed.data);
  if (!lead) return NextResponse.json({ ok: false, error: "No phone number in this lead" }, { status: 400 });

  const result = await saveAdFormLead(db, lead);
  if (result === "invalid") return NextResponse.json({ ok: false, error: "Invalid phone number" }, { status: 400 });
  if (result === "unsaved") return NextResponse.json({ ok: false, error: "Temporary error, retry" }, { status: 503 });
  return NextResponse.json({ ok: true, duplicate: result === "duplicate" });
}
