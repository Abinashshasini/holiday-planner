import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

// Migrations use the Supabase *session* pooler (port 5432): it works on IPv4 networks
// and supports everything drizzle-kit needs. The app itself uses DATABASE_URL (transaction pooler).
const url = process.env.DATABASE_URL_MIGRATIONS ?? process.env.DATABASE_URL;

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: { url: url ?? "" },
  schemaFilter: ["public"],
  strict: true,
  verbose: true,
});
