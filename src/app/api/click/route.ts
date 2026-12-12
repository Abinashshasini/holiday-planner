import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { clickInput, recordClick } from "@/lib/clicks";
import { clientIp, rateLimit } from "@/lib/web/ratelimit";

/**
 * Counts every WhatsApp / Call tap and what happened after the pop-up (lead, skipped, closed).
 * Shown on /dashboard/clicks. Sent with navigator.sendBeacon; always answers 204.
 */
export async function POST(req: NextRequest) {
  const ok = await rateLimit(`click:${clientIp(req.headers)}`, 60, 600);
  const text = await req.text().catch(() => "");
  if (ok && text.length < 5000) {
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {}
    const parsed = clickInput.safeParse(json);
    if (parsed.success) {
      try {
        await recordClick(db, parsed.data);
      } catch (err) {
        console.error("[/api/click] insert failed:", err instanceof Error ? err.name : "unknown");
      }
    }
  }
  return new NextResponse(null, { status: 204 });
}
