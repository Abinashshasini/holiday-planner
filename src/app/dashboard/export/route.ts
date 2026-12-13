import type { NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { leadsCsv } from "@/lib/lead-share";
import { exportWebsiteLeads, getWebsiteLeads, type LeadFilters } from "@/lib/website-leads";

/**
 * GET /dashboard/export: leads as a CSV file for Excel / Google Sheets (admins only).
 * ?ids=a,b,c → those leads; otherwise every lead matching the dashboard filters (kind, range, q).
 */
export async function GET(req: NextRequest) {
  if (!(await getAdmin())) return new Response("Not signed in", { status: 401 });
  const sp = req.nextUrl.searchParams;

  const ids = sp.get("ids");
  let rows;
  if (ids) rows = await getWebsiteLeads(db, ids.split(","));
  else {
    const kind = sp.get("kind");
    const source = sp.get("source");
    const range = sp.get("range");
    const f: Omit<LeadFilters, "page"> = {
      kind: kind === "whatsapp" || kind === "call" || kind === "form" ? kind : undefined,
      source: source === "google" || source === "meta" || source === "other" ? source : undefined,
      range: range === "today" || range === "7d" || range === "30d" || range === "all" ? range : "30d",
      q: sp.get("q")?.slice(0, 60) || undefined,
    };
    rows = await exportWebsiteLeads(db, f);
  }

  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // 2026-12-13
  return new Response(leadsCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="holiday-planner-leads-${day}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
