import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Creates a Drizzle client. App code should import `db` from "@/lib/db" instead;
 * this factory exists so scripts (seed, imports) can connect outside Next.js.
 *
 * Supabase transaction pooler (port 6543) doesn't support prepared statements,
 * hence `prepare: false`.
 */
export function createDb(url: string, options: { max?: number } = {}) {
  const sql = postgres(url, { prepare: false, max: options.max ?? 5 });
  return { db: drizzle(sql, { schema, casing: "snake_case" }), sql };
}

export type Database = ReturnType<typeof createDb>["db"];
