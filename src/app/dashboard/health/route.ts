import { NextResponse } from "next/server";
import postgres from "postgres";
import { getTableConfig } from "drizzle-orm/pg-core";
import { getAdmin } from "@/lib/auth";
import { db, websiteLeads } from "@/lib/db";
import { leadStats, listWebsiteLeads } from "@/lib/website-leads";

export const dynamic = "force-dynamic";

/**
 * Admin-only connection check: /dashboard/health. Shows which database host and port the server uses
 * (never the password), how long "select 1" takes, and the exact error if it fails.
 */
export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Sign in at /dashboard/admin first" }, { status: 401 });

  const raw = process.env.DATABASE_URL ?? "";
  let target: Record<string, unknown> = { set: Boolean(raw) };
  try {
    const u = new URL(raw);
    target = {
      set: true,
      host: u.hostname,
      port: u.port || "5432",
      user: u.username,
      usesPooler: u.hostname.endsWith("pooler.supabase.com"),
      hasSpacesOrQuotes: /[\s"']/.test(raw),
    };
  } catch {
    target = { set: Boolean(raw), parseError: "DATABASE_URL is not a valid address (check special characters in the password)" };
  }

  const started = Date.now();
  const sql = postgres(raw, { prepare: false, max: 1, connect_timeout: 4 });
  try {
    const rows = await Promise.race([
      sql`select 1 as ok, (select count(*) from website_leads)::int as leads`,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("No answer from the database within 7 seconds")), 7000)),
    ]);
    // The same steps as the leads page, one at a time, each with its own time limit.
    const cols = await sql<{ column_name: string }[]>`select column_name from information_schema.columns where table_name = 'website_leads'`;
    const have = new Set(cols.map((c) => c.column_name));
    const missingColumns = getTableConfig(websiteLeads).columns.map((c) => c.name).filter((n) => !have.has(n));
    const step = async (name: string, run: () => Promise<unknown>) => {
      const t = Date.now();
      try {
        await Promise.race([run(), new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out after 3 s")), 3000))]);
        return { step: name, ok: true, ms: Date.now() - t };
      } catch (e) {
        const err = e as { code?: string; message?: string };
        return { step: name, ok: false, ms: Date.now() - t, code: err.code, error: err.message };
      }
    };
    const steps = [
      await step("list leads", () => listWebsiteLeads(db, { page: 1 })),
      await step("lead stats", () => leadStats(db)),
    ];
    return NextResponse.json({ ok: true, ms: Date.now() - started, leads: rows[0]?.leads, missingColumns, steps, node: process.version, target });
  } catch (e) {
    const err = e as { code?: string; message?: string };
    return NextResponse.json({ ok: false, ms: Date.now() - started, code: err.code, error: err.message, node: process.version, target }, { status: 500 });
  } finally {
    void sql.end({ timeout: 1 }).catch(() => {});
  }
}
