import { after, NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { googleLeadSchema, leadFromGoogle } from "@/lib/ad-form-leads";
import { saveAdFormLead } from "@/lib/ad-form-save";
import { esc, sendTelegram } from "@/lib/integrations/telegram";
import { clientIp, rateLimit } from "@/lib/web/ratelimit";
import { sameSecret } from "@/lib/web/secret";

/**
 * Google Ads lead form webhook. In Google Ads → the lead form → "Export leads from Google Ads" →
 * webhook: URL https://www.holidayplanner.agency/api/leads/google and the key from GOOGLE_LEAD_FORM_KEY.
 * Google expects 200 "{}" on success; 4xx is not retried, 5xx is retried.
 * Never log names, numbers or bodies here.
 */
export async function POST(req: NextRequest) {
  if (!(await rateLimit(`google-leads:${clientIp(req.headers)}`, 120, 60))) return NextResponse.json({ message: "Too many requests" }, { status: 429 });

  const key = process.env.GOOGLE_LEAD_FORM_KEY;
  if (!key) return NextResponse.json({ message: "Not configured" }, { status: 503 });

  const parsed = googleLeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const p = parsed.data;
  if (!sameSecret(p.google_key, key)) return NextResponse.json({ message: "Invalid key" }, { status: 401 });

  // "Send test data" button in Google Ads: tell the team it works, don't save it.
  if (p.is_test) {
    const chat = process.env.TELEGRAM_CHAT_ID;
    if (chat) after(() => sendTelegram(chat, `🧪 <b>Google lead form test</b> received${p.form_id != null ? ` (form ${esc(String(p.form_id))})` : ""}. The connection works.`));
    return NextResponse.json({});
  }

  const lead = leadFromGoogle(p);
  if (!lead) return NextResponse.json({ message: "No phone number in this lead" }, { status: 400 });

  const result = await saveAdFormLead(db, lead);
  if (result === "invalid") return NextResponse.json({ message: "Invalid phone number" }, { status: 400 });
  if (result === "unsaved") return NextResponse.json({ message: "Temporary error" }, { status: 503 });
  return NextResponse.json({});
}
