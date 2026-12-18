import { NextResponse } from "next/server";
import postgres from "postgres";
import { getAdmin } from "@/lib/auth";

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
    return NextResponse.json({ ok: true, ms: Date.now() - started, leads: rows[0]?.leads, node: process.version, target });
  } catch (e) {
    const err = e as { code?: string; message?: string };
    return NextResponse.json({ ok: false, ms: Date.now() - started, code: err.code, error: err.message, node: process.version, target }, { status: 500 });
  } finally {
    void sql.end({ timeout: 1 }).catch(() => {});
  }
}
