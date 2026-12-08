import "server-only";
import { createDb, type Database } from "./client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local (Supabase → Connect → Transaction pooler).");

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __crmDb?: Database };

export const db: Database =
  globalForDb.__crmDb ?? createDb(url, { max: process.env.NODE_ENV === "production" ? 1 : 5 }).db;

if (process.env.NODE_ENV !== "production") globalForDb.__crmDb = db;

export * from "./schema";
