// Fills the new package fields (season, stay, who it suits, FAQs, things to carry) in Sanity, and creates the
// Gangasagar Mela 2027 package. The values come from the "Package data for Sanity" doc.
//
// Everything is written as a DRAFT: nothing on the website changes until you open each package in
// /studio, check it and click Publish. Fields you have already filled in are never overwritten.
// Prices, hotel names and photos are left for you.
//
// Run: npx tsx scripts/fill-packages.ts
// Needs NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (Editor) in .env.local.
import "./load-env";
import { createClient, type SanityDocument } from "next-sanity";

type Hotel = { nights: string; place: string; level?: string };
type Fill = {
  availableMonths?: number[];
  seasonTags?: string[];
  bestTime?: string;
  hotels?: Hotel[];
  mealPlan?: "none" | "breakfast" | "breakfast-dinner" | "all";
  vehicle?: string;
  pickup?: string;
  goodFor?: string[];
  groupMin?: number;
  groupMax?: number;
  pace?: "relaxed" | "moderate" | "packed";
  thingsToCarry?: string[];
  faqs?: { q: string; a: string }[];
  /** Fields that replace what is there now (only used for a known fix). */
  replace?: Record<string, unknown>;
};

const CAR = "AC Swift Dzire (up to 4) or Innova Crysta (up to 6); Tempo Traveller for bigger groups";
const BBSR = "Bhubaneswar airport or railway station";

const FILLS: Record<string, Fill> = {
  "puri-jagannath-ratha-yatra-tour": {
    availableMonths: [6, 7],
    seasonTags: ["festival", "pilgrimage"],
    bestTime: "Rath Yatra: 5 July 2027 (Bahuda Yatra, the return, is 13 July)",
    hotels: [{ nights: "Night 1–2", place: "Puri, near the temple zone", level: "3 star" }],
    mealPlan: "breakfast-dinner",
    vehicle: "AC car for local transfers in Puri",
    pickup: "Bhubaneswar airport or railway station, or Puri railway station",
    goodFor: ["Pilgrims", "Families", "Friends"],
    groupMin: 2,
    groupMax: 12,
    pace: "moderate",
    thingsToCarry: ["Light cotton clothes", "An umbrella or rain jacket (July is monsoon)", "Slip-on sandals", "ORS and a water bottle", "Photo ID", "A small bag (large bags slow you down in the crowd)"],
    faqs: [
      { q: "Can we get close to the chariots?", a: "The crowd near the chariots is very heavy. Your guide finds a safe viewing spot on Badadanda for your group." },
      { q: "Is it safe for children and seniors?", a: "Yes, if you keep to the viewing spot we choose and avoid the front of the crowd. We plan rest breaks at the hotel." },
      { q: "When should we book?", a: "As early as possible. Rooms near the temple fill up weeks before Rath Yatra." },
      { q: "Can non-Hindus enter the Jagannath Temple?", a: "No, only Hindus are allowed inside. Everyone can watch the Rath Yatra procession on the street." },
    ],
  },
  "golden-triangle-tour-odisha": {
    seasonTags: ["winter"],
    bestTime: "October to March",
    hotels: [
      { nights: "Night 1–2", place: "Puri", level: "3 star" },
      { nights: "Night 3", place: "Bhubaneswar", level: "3 star" },
    ],
    mealPlan: "breakfast",
    vehicle: CAR,
    pickup: BBSR,
    goodFor: ["Families", "Couples", "Seniors"],
    groupMin: 2,
    groupMax: 12,
    pace: "moderate",
    thingsToCarry: ["Cotton clothes and one set of traditional wear for temples", "Sunscreen and a hat", "Comfortable shoes you can slip off at temples", "Photo ID"],
    faqs: [
      { q: "Will we see dolphins at Chilika?", a: "Irrawaddy dolphins are often seen from the boats at Satapada, especially November to February, but sightings are never certain." },
      { q: "Is there a dress code at the Jagannath Temple?", a: "Yes. Wear modest traditional clothes; shorts, sleeveless tops and ripped jeans are not allowed." },
      { q: "Can VIP darshan be arranged?", a: "Ask us when you book. Where the temple allows it, we arrange it; any temple charges are extra." },
      { q: "Can we add a night or skip Chilika?", a: "Yes. Every plan can be changed for your dates and pace." },
    ],
  },
  "spiritual-tour-odisha": {
    seasonTags: ["pilgrimage", "winter"],
    bestTime: "October to March; avoid April–June heat with seniors",
    hotels: [
      { nights: "Night 1–2", place: "Bhubaneswar", level: "3 star" },
      { nights: "Night 3–4", place: "Puri", level: "3 star" },
    ],
    mealPlan: "breakfast",
    vehicle: CAR,
    pickup: BBSR,
    goodFor: ["Pilgrims", "Seniors", "Families"],
    groupMin: 2,
    groupMax: 12,
    pace: "relaxed",
    thingsToCarry: ["Traditional clothes for temple visits", "Slip-on footwear", "A small bag for offerings", "Regular medicines", "Photo ID"],
    faqs: [
      { q: "Can non-Hindus enter these temples?", a: "Only Hindus may enter the Jagannath and Lingaraj temples. Konark and most other sites are open to everyone." },
      { q: "Is there a dress code?", a: "Yes, at the Jagannath Temple: modest traditional clothes, no shorts or sleeveless tops." },
      { q: "Are temple donations included?", a: "No. Puja charges and donations are paid by you directly at each temple." },
      { q: "Is this suitable for elderly parents?", a: "Yes. Drives are short, there is free time every day, and we can arrange wheelchair help where temples allow it." },
    ],
  },
  "odisha-family-tour-package": {
    seasonTags: ["winter", "summer"],
    bestTime: "October to March, or the May–June school holidays",
    hotels: [
      { nights: "Night 1–2", place: "Bhubaneswar", level: "3 star" },
      { nights: "Night 3–5", place: "Puri (family rooms)", level: "3 star" },
    ],
    mealPlan: "breakfast",
    vehicle: "AC Innova Crysta, or a Tempo Traveller for big families",
    pickup: BBSR,
    goodFor: ["Families", "Seniors"],
    groupMin: 2,
    groupMax: 12,
    pace: "relaxed",
    thingsToCarry: ["Sunscreen, caps and sunglasses", "Swimwear and a change of clothes for the beach", "Snacks and water for the children", "Traditional clothes for the temple", "Photo ID for adults"],
    faqs: [
      { q: "Is the zoo open every day?", a: "Nandankanan is closed on Mondays, so we plan your zoo day for another day." },
      { q: "Are tickets included?", a: "No. Zoo and monument tickets and Chilika boating are paid on the spot." },
      { q: "Can we get an extra bed for a child?", a: "Yes, ask when you book. Charges depend on the hotel." },
      { q: "Is the sea safe for children at Puri?", a: "Swim only in the marked area with lifeguards, and avoid the water when red flags are up." },
    ],
  },
  "satakosia-wildlife-tour": {
    availableMonths: [10, 11, 12, 1, 2, 3, 4, 5],
    seasonTags: ["winter", "weekend"],
    bestTime: "November to February",
    hotels: [{ nights: "Night 1–2", place: "Satakosia", level: "Eco camp / tents" }],
    mealPlan: "breakfast-dinner",
    vehicle: CAR,
    pickup: "Bhubaneswar or Angul",
    goodFor: ["Couples", "Friends", "Families"],
    groupMin: 2,
    groupMax: 12,
    pace: "relaxed",
    thingsToCarry: ["A torch", "Mosquito repellent", "A warm layer for winter nights", "Binoculars", "Closed walking shoes", "Clothes in greens and browns, not bright colours"],
    faqs: [
      { q: "Is the boat ride always on?", a: "It depends on the river level and the forest department. If it is stopped, we replace it with a nature walk." },
      { q: "Will we see crocodiles?", a: "Gharials and mugger crocodiles are often seen on the sandbanks in winter, but wildlife is never guaranteed." },
      { q: "Is there phone signal at the camp?", a: "It is weak or missing in places. Tell family before you go." },
      { q: "Is the tent stay comfortable?", a: "Camp tents have beds and attached bathrooms." },
    ],
  },
  "odisha-adventure-tour": {
    replace: { location: "Koraput · Deomali · Duduma" },
    availableMonths: [9, 10, 11, 12, 1, 2, 3],
    seasonTags: ["winter"],
    bestTime: "September to February",
    hotels: [{ nights: "Night 1–3", place: "Koraput or Jeypore", level: "3 star" }],
    mealPlan: "breakfast-dinner",
    vehicle: CAR,
    pickup: "Koraput railway station",
    goodFor: ["Friends", "Couples", "Solo travellers"],
    groupMin: 2,
    groupMax: 12,
    pace: "packed",
    thingsToCarry: ["Trekking shoes with grip", "A warm jacket (Deomali mornings are cold)", "A rain cover", "A refillable water bottle", "Energy snacks", "A small first-aid kit"],
    faqs: [
      { q: "How hard is the Deomali trek?", a: "It is an easy to moderate walk to the summit. Anyone used to walking a few kilometres can do it." },
      { q: "Is adventure insurance included?", a: "No. We recommend you buy it before the trip." },
      { q: "Can we swim at Duduma?", a: "No. The falls and the pools are dangerous; enjoy them from the viewpoints." },
      { q: "Is there an age limit?", a: "No fixed limit, but the days are long and active. Tell us about anyone with health concerns." },
    ],
  },
  "tribal-tour": {
    availableMonths: [10, 11, 12, 1, 2, 3],
    seasonTags: ["winter"],
    bestTime: "October to March",
    hotels: [
      { nights: "Night 1–2", place: "Rayagada", level: "3 star" },
      { nights: "Night 3–4", place: "Koraput or Jeypore", level: "3 star" },
    ],
    mealPlan: "breakfast",
    vehicle: CAR,
    pickup: "Rayagada railway station",
    goodFor: ["Couples", "Friends", "Solo travellers"],
    groupMin: 2,
    groupMax: 8,
    pace: "moderate",
    thingsToCarry: ["Small-denomination cash for markets", "Modest clothes", "A hat and sunscreen", "Comfortable walking shoes", "A reusable shopping bag"],
    faqs: [
      { q: "Can we take photos of people?", a: "Only with permission. Your guide asks first; some communities and markets charge a small fee or prefer no photos." },
      { q: "Which days are the markets?", a: "Each market is on a fixed weekday, so we set your dates around the markets you most want to see." },
      { q: "Can we buy crafts directly?", a: "Yes. Buying from the artisans helps the villages; carry cash, as cards rarely work." },
      { q: "Is it respectful to visit?", a: "Yes, with a local guide who knows the communities. We visit only where we are welcome." },
    ],
  },
  "bhubaneswar-city-tour": {
    replace: { priceUnit: "per car" },
    seasonTags: ["weekend", "pilgrimage"],
    bestTime: "Any day; start by 8 AM to beat the heat",
    mealPlan: "none",
    vehicle: "AC sedan for 8 hours; Innova for up to 6 at extra cost",
    pickup: "Anywhere in Bhubaneswar city",
    goodFor: ["Pilgrims", "Families", "Seniors", "Solo travellers"],
    groupMin: 1,
    groupMax: 6,
    pace: "moderate",
    thingsToCarry: ["Water and a cap", "Traditional clothes for Lingaraj", "Cash for tickets"],
    faqs: [
      { q: "Can non-Hindus enter Lingaraj Temple?", a: "No, only Hindus may go inside. There is a viewing platform outside where everyone can see the temple." },
      { q: "Are tickets included?", a: "No. Monument and museum tickets are paid on the spot." },
      { q: "What if we need the car longer?", a: "Extra hours are charged at the rate on the Car rental page." },
      { q: "Can we start from the railway station or airport?", a: "Yes. Tell us your train or flight time." },
    ],
  },
};

const GANGASAGAR_ID = "package-gangasagar-mela-2027-tour";
const GANGASAGAR: Fill & Record<string, unknown> = {
  title: "Gangasagar Mela 2027 Tour",
  slug: { _type: "slug", current: "gangasagar-mela-2027-tour" },
  location: "Kolkata · Sagar Island",
  duration: "3 Days / 2 Nights",
  category: "heritage",
  priceUnit: "per person",
  isOnSale: false,
  order: 1,
  highlights: ["Makar Sankranti holy dip", "Kapil Muni Temple", "Muri Ganga ferry crossing"],
  overview:
    "A guided pilgrimage to the Gangasagar Mela for Makar Sankranti. We handle the car from Kolkata, the ferry wait, a room near the mela and help in the crowd, so your family can focus on the holy dip.",
  included: ["AC car from Kolkata and back", "Ferry tickets Lot 8 ↔ Kachuberia", "2 nights' stay", "Breakfast and dinner", "A helper with your group on the mela day"],
  excluded: ["Train or flight to Kolkata", "Puja, priest and donations", "Lunch", "Anything personal"],
  itinerary: [
    { day: 1, title: "Kolkata to Sagar Island", description: "Pick-up in Kolkata early morning, about 3 hours' drive to Lot 8 near Kakdwip, ferry across the Muri Ganga to Kachuberia, then about 28 km to your stay. Evening at the mela grounds." },
    { day: 2, title: "Makar Sankranti holy dip", description: "Early start for the holy dip at the Ganga sea mouth, darshan at Kapil Muni Temple, and time at the mela. Your helper stays with the group." },
    { day: 3, title: "Return to Kolkata", description: "Morning departure to beat the ferry queues, drive back to Kolkata and drop at Howrah, Sealdah or the airport." },
  ],
  availableMonths: [11, 12, 1],
  seasonTags: ["festival", "pilgrimage", "winter"],
  bestTime: "Makar Sankranti: 14–15 January 2027",
  hotels: [{ nights: "Night 1–2", place: "Sagar Island", level: "Budget" }],
  mealPlan: "breakfast-dinner",
  vehicle: "AC Innova Crysta or Tempo Traveller",
  pickup: "Kolkata: Howrah, Sealdah or the airport",
  goodFor: ["Pilgrims", "Families", "Seniors"],
  groupMin: 2,
  groupMax: 12,
  pace: "moderate",
  thingsToCarry: ["Warm jacket and shawl", "A change of clothes and a towel in a small bag", "Slip-on sandals", "Medicines for seniors", "A power bank", "Photo ID for each person"],
  faqs: [
    { q: "When is the holy dip in 2027?", a: "Makar Sankranti is on Friday, 15 January 2027 in most calendars. The busiest days are the 14th and 15th." },
    { q: "How long is the ferry wait?", a: "Crossings depend on the tide, so it can be several hours near Sankranti. We start early and keep your group together." },
    { q: "Is it okay for elderly parents?", a: "Yes, with care. If your calendar allows, a day just before or after the 14th–15th peak is much calmer." },
    { q: "Can we add Puri to this trip?", a: "Yes. Many families do Puri and Konark before or after Gangasagar. Tell us your dates and we plan the order." },
  ],
};

/** Sanity array items need a _key (and objects a _type). */
function toSanity(fill: Fill): Record<string, unknown> {
  const { replace: _replace, ...fields } = fill;
  void _replace;
  const out: Record<string, unknown> = { ...fields };
  if (fill.hotels) out.hotels = fill.hotels.map((h, i) => ({ _key: `hotel${i}`, _type: "hotelStay", ...h }));
  if (fill.faqs) out.faqs = fill.faqs.map((f, i) => ({ _key: `faq${i}`, _type: "packageFaq", ...f }));
  const itinerary = (fill as Record<string, unknown>).itinerary as Record<string, unknown>[] | undefined;
  if (itinerary) out.itinerary = itinerary.map((d, i) => ({ _key: `day${i}`, _type: "itineraryDay", ...d }));
  return out;
}

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local");
  const client = createClient({ projectId, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production", apiVersion: "2024-01-01", useCdn: false, token });

  const docs = await client.fetch<SanityDocument[]>(`*[_type == "package" && !(_id in path("drafts.**"))]`);
  const drafts = await client.fetch<SanityDocument[]>(`*[_type == "package" && _id in path("drafts.**")]`);
  const draftIds = new Set(drafts.map((d) => d._id));

  for (const [slug, fill] of Object.entries(FILLS)) {
    const doc = docs.find((d) => (d.slug as { current?: string } | undefined)?.current === slug);
    if (!doc) {
      console.log(`- ${slug}: not found in Sanity, skipped`);
      continue;
    }
    const draftId = `drafts.${doc._id}`;
    const tx = client.transaction();
    // Start the draft from the published package, unless a draft already exists (then keep its edits).
    if (!draftIds.has(draftId)) {
      const { _rev, _createdAt, _updatedAt, ...rest } = doc;
      void _rev; void _createdAt; void _updatedAt;
      tx.createIfNotExists({ ...rest, _id: draftId, _type: "package" });
    }
    tx.patch(draftId, (p) => {
      let q = p.setIfMissing(toSanity(fill));
      if (fill.replace) q = q.set(fill.replace);
      return q;
    });
    await tx.commit();
    console.log(`✓ ${doc.title as string}: draft ready`);
  }

  const existing = docs.find((d) => /ganga\s?sagar/i.test(`${d.title} ${d.location}`));
  if (existing) {
    console.log(`- Gangasagar: "${existing.title as string}" already exists, not created again`);
  } else {
    await client.createIfNotExists({ _id: `drafts.${GANGASAGAR_ID}`, _type: "package", ...toSanity(GANGASAGAR) });
    console.log("✓ Gangasagar Mela 2027 Tour: new draft created (add the price and a photo, then publish)");
  }

  console.log("\nDone. Open /studio → Tour Packages: each package shows as edited. Check it, add prices, hotel names and photos, then Publish.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
