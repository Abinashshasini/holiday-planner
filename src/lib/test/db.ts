// Throwaway in-memory Postgres (PGlite) with our real migrations, for tests.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import * as schema from "@/lib/db/schema";
import type { Db } from "@/lib/db/types";

const MIGRATIONS = fileURLToPath(new URL("../../../drizzle", import.meta.url));

export async function createTestDb(): Promise<{ db: Db; client: PGlite }> {
  const client = new PGlite();
  const db = drizzle(client, { schema, casing: "snake_case" });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return { db: db as unknown as Db, client };
}
