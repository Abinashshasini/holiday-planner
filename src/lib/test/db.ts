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
  // Supabase provides auth.users; fake the bit our migrations reference.
  await client.exec(`create schema auth; create table auth.users (id uuid primary key);`);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  await db.insert(schema.crmSettings).values({ id: 1, newLeadCap: 5, lostReasons: ["Price", "Other"], junkReasons: ["Spam", "Test"] });
  return { db: db as unknown as Db, client };
}

let n = 0;
/** Adds a team member (auth user + profile). */
export async function addRep(
  db: Db,
  client: PGlite,
  over: Partial<typeof schema.profiles.$inferInsert> = {},
): Promise<typeof schema.profiles.$inferSelect> {
  n += 1;
  const id = over.id ?? `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  await client.query(`insert into auth.users(id) values ($1) on conflict do nothing`, [id]);
  const [p] = await db
    .insert(schema.profiles)
    .values({ id, name: `Rep ${n}`, email: `rep${n}@test.in`, role: "sales", active: true, inRotation: true, ...over })
    .returning();
  return p;
}
