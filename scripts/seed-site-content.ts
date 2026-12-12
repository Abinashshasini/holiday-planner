// Copies the website's built-in car rates, reviews and FAQs into Sanity "Website content",
// so the team can edit them in /studio. Safe to run again: it never overwrites an existing document.
// Run: npx tsx scripts/seed-site-content.ts
import "./load-env";
import { createClient } from "next-sanity";
import { CAR_RATES, FAQS, REVIEWS } from "../src/components/site/data";

const num = (s: string) => Number(s.replace(/[^\d]/g, ""));

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local");
  const client = createClient({ projectId, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production", apiVersion: "2024-01-01", useCdn: false, token });

  const doc = {
    _id: "siteContent",
    _type: "siteContent",
    carRates: CAR_RATES.map((r, i) => ({
      _key: `rate${i}`,
      _type: "carRate",
      name: r.name,
      seats: num(r.seats),
      day8: num(r.day8),
      day12: num(r.day12),
      extraKm: num(r.extraKm),
      extraHr: num(r.extraHr),
      night: num(r.night),
    })),
    reviews: REVIEWS.map((r, i) => ({ _key: `review${i}`, _type: "review", ...r })),
    faqs: FAQS.map((f, i) => ({ _key: `faq${i}`, _type: "faq", ...f })),
    googleRating: { value: 4.8 },
  };
  const res = await client.createIfNotExists(doc);
  console.log(res._rev ? "Website content is in Sanity. Edit it at /studio → Website content." : "Done.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
