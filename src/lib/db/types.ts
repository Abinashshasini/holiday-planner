import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "./schema";

/**
 * Any Drizzle database or transaction with our schema. Data functions take this as their first
 * argument, so the app passes the real `db` and tests pass a throwaway in-memory Postgres.
 */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
