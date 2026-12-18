import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { createDb, type Database } from "./client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local (Supabase → Connect → Transaction pooler).");

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __crmDb?: Database };

function connect(): Database {
  if (process.env.NODE_ENV !== "production") return createDb(url!, { max: 5 }).db;
  // On Vercel the server is paused between visits. A connection left open across a pause can go dead
  // without an error, and every later query then waits behind it. attachDatabasePool closes idle
  // connections before each pause, and the short idle timeout does the same anywhere else.
  const { db, sql } = createDb(url!, { max: 3, idleTimeout: 5 });
  attachDatabasePool(sql);
  return db;
}

export const db: Database = globalForDb.__crmDb ?? connect();

if (process.env.NODE_ENV !== "production") globalForDb.__crmDb = db;

export * from "./schema";
