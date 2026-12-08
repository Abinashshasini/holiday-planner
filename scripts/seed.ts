// Seeds CRM defaults (settings + starter playbooks). Run: npm run db:seed
import "./load-env";
import { createDb } from "../src/lib/db/client";
import { seed } from "./seed-data";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set in .env.local");
  const { db, sql } = createDb(url, { max: 1 });
  try {
    const result = await seed(db);
    console.log(`Settings: ${result.settings}. Playbooks created: ${result.playbooks}${result.playbooks ? "" : " (already seeded)"}.`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
