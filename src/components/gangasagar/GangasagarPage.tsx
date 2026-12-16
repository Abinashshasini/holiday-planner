import Link from "next/link";
import { getAllPackages } from "@/sanity/queries";
import PageIntro, { JsonLd } from "@/components/site/PageIntro";
import PackageCard from "@/components/site/PackageCard";
import { Band } from "@/components/site/Band";
import { PAGE_IMAGES, PHONE_DISPLAY, SITE_URL, telLink, whatsappLink, ogImages } from "@/components/site/data";
import { ChatIcon, PhoneIcon } from "@/components/site/icons";

/**
 * Gangasagar Mela 2027 landing page, in English and Bengali (most Gangasagar pilgrims are Bengali).
 * Facts checked on 11 Dec 2026: the state had not published official mela dates yet. Update DATES
 * when the West Bengal government / South 24 Parganas district announces them.
 */

export type Lang = "en" | "bn";

export const PATHS: Record<Lang, string> = { en: "/gangasagar-mela-2027", bn: "/bn/gangasagar-mela-2027" };

type Copy = {
  crumb: string;
  eyebrow: string;
  title: string;
  lead: string;
  ctaWhatsApp: string;
  ctaCall: string;
  waMessage: string;
  datesTitle: string;
  dates: { label: string; value: string; note?: string }[];
  datesNote: string;
  routeTitle: string;
  route: { title: string; text: string }[];
  routeNote: string;
  packagesTitle: string;
  packagesLead: string;
  noPackages: string;
  tipsTitle: string;
  tips: string[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  otherLang: string;
};

const COPY: Record<Lang, Copy> = {
  en: {
    crumb: "Gangasagar Mela 2027",
    eyebrow: "Makar Sankranti · Sagar Island, West Bengal",
    title: "Gangasagar Mela 2027: plan the holy dip without the stress",
    lead: "The mela is one of the biggest gatherings in India, and cars, rooms and ferry slots near Sankranti fill up early. Tell us where you're starting from and how many are coming; we send one plan and one price on WhatsApp.",
    ctaWhatsApp: "Plan my Gangasagar trip",
    ctaCall: "Call",
    waMessage: "Hi Holiday Planner, I want to go to Gangasagar Mela 2027. Starting from: , people: , dates: ",
    datesTitle: "Gangasagar Mela 2027 dates",
    dates: [
      { label: "Makar Sankranti (main holy dip)", value: "Friday, 15 January 2027", note: "The Sun enters Capricorn at 9:14 PM on 14 January, so many calendars keep the dip on the 15th; some list the 14th." },
      { label: "Mela period (expected)", value: "About 10 to 17 January 2027", note: "Reported in November 2026; not yet confirmed by the state." },
      { label: "Busiest days", value: "14 and 15 January", note: "Expect long queues at the ferry and at Kapil Muni temple." },
    ],
    datesNote: "The West Bengal government had not published official 2027 dates when we last checked (11 December 2026). We will update this page when it does.",
    routeTitle: "How you get there from Kolkata",
    route: [
      { title: "Kolkata to Lot 8 (Harwood Point)", text: "About 85–90 km south by road, near Kakdwip. Usually 3 hours or more in mela traffic." },
      { title: "Ferry across the Muri Ganga", text: "Vessels run from Lot 8 to Kachuberia on Sagar Island. Crossings depend on the tide, so waits can be long." },
      { title: "Kachuberia to the mela ground", text: "About 28 km by road to the beach and Kapil Muni temple." },
    ],
    routeNote: "There is no bridge to Sagar Island, so the ferry is the slow part. Starting early in the morning helps.",
    packagesTitle: "Our Gangasagar packages",
    packagesLead: "Price per person, two people sharing a room. Every plan can be changed for your dates.",
    noPackages: "Gangasagar plans are made to order for the mela. Message us your starting city, dates and number of people for a price.",
    tipsTitle: "Before you go",
    tips: [
      "Book early. Cars and rooms close to the mela are the first to go.",
      "Carry warm clothes: January mornings on the island are cold and windy, especially after the dip.",
      "Keep a change of clothes and a towel in a small bag; you may wait at the ferry for hours.",
      "For elderly family members, avoid the 14th–15th peak if your calendar allows another day.",
      "Agree on a meeting point with your group. Phones often have weak signal in the crowd.",
    ],
    faqTitle: "Questions people ask",
    faqs: [
      { q: "When is the holy dip in 2027?", a: "Makar Sankranti falls on Friday, 15 January 2027 in most calendars (the Sun enters Capricorn at 9:14 PM on the 14th). Confirm the day with your family priest." },
      { q: "Can we combine Gangasagar with Puri?", a: "Yes. Many families do Puri and Konark in Odisha and Gangasagar in the same trip. Tell us your dates and we'll plan the order." },
      { q: "How do we book?", a: "Message us on WhatsApp or call. We send a plan and a price. Pay a 10% advance by UPI or bank transfer to confirm; the rest is paid closer to the travel date." },
    ],
    otherLang: "বাংলায় পড়ুন",
  },
  bn: {
    crumb: "গঙ্গাসাগর মেলা ২০২৭",
    eyebrow: "মকর সংক্রান্তি · সাগরদ্বীপ, পশ্চিমবঙ্গ",
    title: "গঙ্গাসাগর মেলা ২০২৭: নিশ্চিন্তে পুণ্যস্নানের পরিকল্পনা",
    lead: "এই মেলা দেশের সবচেয়ে বড় সমাবেশগুলোর একটি। সংক্রান্তির কাছাকাছি গাড়ি, থাকার ঘর আর ভেসেলের ভিড় অনেক আগেই ভরে যায়। কোথা থেকে যাত্রা শুরু করবেন আর কতজন যাবেন জানান, আমরা হোয়াটসঅ্যাপে একটা পরিকল্পনা আর একটা দাম পাঠাব।",
    ctaWhatsApp: "গঙ্গাসাগর যাত্রার পরিকল্পনা করুন",
    ctaCall: "ফোন করুন",
    waMessage: "নমস্কার Holiday Planner, আমি গঙ্গাসাগর মেলা ২০২৭-এ যেতে চাই। কোথা থেকে: , কতজন: , তারিখ: ",
    datesTitle: "গঙ্গাসাগর মেলা ২০২৭-এর তারিখ",
    dates: [
      { label: "মকর সংক্রান্তি (মূল পুণ্যস্নান)", value: "শুক্রবার, ১৫ জানুয়ারি ২০২৭", note: "১৪ জানুয়ারি রাত ৯:১৪-এ সূর্য মকর রাশিতে প্রবেশ করবে, তাই বেশিরভাগ পঞ্জিকায় স্নান ১৫ তারিখে; কিছু পঞ্জিকায় ১৪ তারিখ।" },
      { label: "মেলার সময় (সম্ভাব্য)", value: "মোটামুটি ১০ থেকে ১৭ জানুয়ারি ২০২৭", note: "নভেম্বর ২০২৬-এর খবর অনুযায়ী; রাজ্য সরকার এখনও নিশ্চিত করেনি।" },
      { label: "সবচেয়ে ভিড়ের দিন", value: "১৪ ও ১৫ জানুয়ারি", note: "ভেসেল ঘাটে আর কপিল মুনির মন্দিরে লম্বা লাইন হয়।" },
    ],
    datesNote: "১১ ডিসেম্বর ২০২৬ পর্যন্ত পশ্চিমবঙ্গ সরকার ২০২৭-এর সরকারি তারিখ ঘোষণা করেনি। ঘোষণা হলে আমরা এই পাতা আপডেট করব।",
    routeTitle: "কলকাতা থেকে কীভাবে যাবেন",
    route: [
      { title: "কলকাতা থেকে লট ৮ (হারউড পয়েন্ট)", text: "সড়কপথে দক্ষিণে প্রায় ৮৫–৯০ কিমি, কাকদ্বীপের কাছে। মেলার ভিড়ে সাধারণত ৩ ঘণ্টা বা তার বেশি লাগে।" },
      { title: "মুড়িগঙ্গা পার হওয়া", text: "লট ৮ থেকে সাগরদ্বীপের কচুবেড়িয়া পর্যন্ত ভেসেল চলে। জোয়ার-ভাটার ওপর পারাপার নির্ভর করে, তাই অপেক্ষা লম্বা হতে পারে।" },
      { title: "কচুবেড়িয়া থেকে মেলা প্রাঙ্গণ", text: "সমুদ্রতট আর কপিল মুনির মন্দির পর্যন্ত সড়কপথে প্রায় ২৮ কিমি।" },
    ],
    routeNote: "সাগরদ্বীপে কোনো সেতু নেই, তাই ভেসেলেই সবচেয়ে বেশি সময় লাগে। ভোরে রওনা দিলে সুবিধা হয়।",
    packagesTitle: "আমাদের গঙ্গাসাগর প্যাকেজ",
    packagesLead: "জনপ্রতি দাম, একঘরে দুজন। আপনার তারিখ অনুযায়ী যেকোনো পরিকল্পনা বদলানো যায়।",
    noPackages: "মেলার জন্য গঙ্গাসাগর যাত্রা আলাদা করে সাজানো হয়। দামের জন্য কোথা থেকে যাবেন, তারিখ আর কতজন, হোয়াটসঅ্যাপে জানান।",
    tipsTitle: "যাওয়ার আগে",
    tips: [
      "আগে বুক করুন। মেলার কাছাকাছি গাড়ি আর ঘর সবার আগে শেষ হয়।",
      "গরম জামা সঙ্গে রাখুন: জানুয়ারির ভোরে দ্বীপে ঠান্ডা আর হাওয়া থাকে, বিশেষ করে স্নানের পরে।",
      "একটা ছোট ব্যাগে এক সেট জামা আর গামছা রাখুন; ভেসেল ঘাটে কয়েক ঘণ্টা অপেক্ষা করতে হতে পারে।",
      "বয়স্কদের নিয়ে গেলে, সম্ভব হলে ১৪–১৫ তারিখের ভিড় এড়িয়ে অন্য দিন বেছে নিন।",
      "দলের সবার সঙ্গে একটা দেখা করার জায়গা ঠিক করে রাখুন। ভিড়ে ফোনের নেটওয়ার্ক প্রায়ই দুর্বল থাকে।",
    ],
    faqTitle: "সাধারণ প্রশ্ন",
    faqs: [
      { q: "২০২৭-এ পুণ্যস্নান কবে?", a: "বেশিরভাগ পঞ্জিকা অনুযায়ী মকর সংক্রান্তি শুক্রবার, ১৫ জানুয়ারি ২০২৭ (১৪ তারিখ রাত ৯:১৪-এ সূর্য মকর রাশিতে প্রবেশ করবে)। আপনার পারিবারিক পুরোহিতের কাছে দিনটি নিশ্চিত করে নিন।" },
      { q: "গঙ্গাসাগরের সঙ্গে পুরী কি একসঙ্গে যাওয়া যায়?", a: "হ্যাঁ। অনেক পরিবার একই যাত্রায় ওড়িশার পুরী-কোনারক আর গঙ্গাসাগর ঘোরেন। তারিখ জানালে আমরা কোনটা আগে যাবেন তা সাজিয়ে দেব।" },
      { q: "কীভাবে বুক করব?", a: "হোয়াটসঅ্যাপে মেসেজ করুন বা ফোন করুন। আমরা পরিকল্পনা আর দাম পাঠাব। নিশ্চিত করতে UPI বা ব্যাংক ট্রান্সফারে ১০% অগ্রিম দিন; বাকিটা যাত্রার কাছাকাছি দিতে হয়।" },
    ],
    otherLang: "Read in English",
  },
};

export default async function GangasagarPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const other: Lang = lang === "en" ? "bn" : "en";
  const all = await getAllPackages().catch(() => []);
  const packages = all.filter((p) => /ganga\s?sagar|sagar island/i.test(`${p.title} ${p.location}`));
  const image = packages[0]?.coverImage ?? packages[0]?.image ?? PAGE_IMAGES.packages;
  const url = `${SITE_URL}${PATHS[lang]}`;
  const wa = whatsappLink(c.waMessage);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang === "bn" ? "bn-IN" : "en-IN",
    url,
    mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div lang={lang === "bn" ? "bn" : undefined}>
      <JsonLd data={faqJsonLd} />
      <PageIntro
        marquee={["Gangasagar", "Kapil Muni", "Makar Sankranti", "Mela 2027"]}
        crumbs={[{ name: c.crumb, href: PATHS[lang] }]}
        eyebrow={c.eyebrow}
        title={c.title}
        image={image}
        next="white"
        lead={<p>{c.lead}</p>}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <a href={wa} data-package-name="Gangasagar Mela 2027" className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-saffron-light px-6 text-[17px] font-semibold text-ink">
              <ChatIcon /> {c.ctaWhatsApp}
            </a>
            <a href={telLink} className="hp-glass inline-flex min-h-[52px] items-center gap-2 rounded-full px-6 text-[17px] font-semibold text-white">
              <PhoneIcon /> {c.ctaCall} {PHONE_DISPLAY}
            </a>
            <Link href={PATHS[other]} hrefLang={other === "bn" ? "bn" : "en"} lang={other === "bn" ? "bn" : "en"} className="px-2 font-medium text-white underline underline-offset-4">
              {c.otherLang}
            </Link>
          </div>
        }
      />

      <Band tone="white" next="wash" shape="wave" aria-labelledby="dates-title">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6">
          <h2 id="dates-title" className="font-serif text-[32px] font-medium">{c.datesTitle}</h2>
          <dl className="grid gap-6 md:grid-cols-3">
            {c.dates.map((d) => (
              <div key={d.label} className="flex flex-col gap-2 rounded-[20px] border border-line bg-cream p-6">
                <dt className="text-sm font-semibold tracking-wide text-saffron-deep uppercase">{d.label}</dt>
                <dd className="flex flex-col gap-2">
                  <span className="font-serif text-2xl">{d.value}</span>
                  {d.note ? <span className="text-sm text-soft">{d.note}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-soft">{c.datesNote}</p>
        </div>
      </Band>

      <Band tone="wash" next="ink" shape="hills" aria-labelledby="route-title">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-5 py-14 md:px-6">
          <h2 id="route-title" className="font-serif text-[32px] font-medium">{c.routeTitle}</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {c.route.map((r, i) => (
              <li key={r.title} className="relative flex flex-col gap-2 border-t-2 border-ink pt-6">
                <span aria-hidden="true" className="absolute -top-[9px] left-0 size-4 rounded-full bg-saffron shadow-[0_0_0_5px_var(--color-saffron-wash)]" />
                <span className="font-serif text-4xl leading-none font-medium">{i + 1}</span>
                <h3 className="text-lg font-semibold">{r.title}</h3>
                <p className="text-body">{r.text}</p>
              </li>
            ))}
          </ol>
          <p className="text-body">{c.routeNote}</p>
        </div>
      </Band>

      <Band tone="ink" next="cream" shape="curve" aria-labelledby="pk-title">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-14 md:px-6">
          <div className="flex flex-col gap-2">
            <h2 id="pk-title" className="font-serif text-[32px] font-medium">{c.packagesTitle}</h2>
            <p className="text-body">{packages.length ? c.packagesLead : c.noPackages}</p>
          </div>
          {packages.length ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((p) => (
                <li key={p._id} className="flex">
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          ) : (
            <a href={wa} data-package-name="Gangasagar Mela 2027" className="inline-flex min-h-[52px] items-center gap-2 self-start rounded-full bg-saffron-light px-6 text-[17px] font-semibold text-ink">
              <ChatIcon /> {c.ctaWhatsApp}
            </a>
          )}
        </div>
      </Band>

      <Band tone="cream" next="ink" shape="wave">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-14 md:px-6 lg:grid-cols-2">
          <section aria-labelledby="tips-title" className="flex flex-col gap-4">
            <h2 id="tips-title" className="font-serif text-[32px] font-medium">{c.tipsTitle}</h2>
            <div className="hp-prose">
              <ul>
                {c.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </section>
          <section aria-labelledby="faq-title" className="flex flex-col gap-4">
            <h2 id="faq-title" className="font-serif text-[32px] font-medium">{c.faqTitle}</h2>
            <dl className="flex flex-col gap-6">
              {c.faqs.map((f) => (
                <div key={f.q}>
                  <dt className="text-[17px] font-semibold">{f.q}</dt>
                  <dd className="mt-1.5 text-body">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </Band>
    </div>
  );
}

export function gangasagarMetadata(lang: Lang) {
  const c = COPY[lang];
  const description =
    lang === "en"
      ? "Gangasagar Mela 2027 dates (Makar Sankranti, 15 Jan), how to reach Sagar Island from Kolkata, tips for the crowd, and trip packages."
      : "গঙ্গাসাগর মেলা ২০২৭-এর তারিখ (মকর সংক্রান্তি, ১৫ জানুয়ারি), কলকাতা থেকে সাগরদ্বীপ যাওয়ার পথ, দরকারি পরামর্শ আর যাত্রার প্যাকেজ।";
  return {
    title: lang === "en" ? "Gangasagar Mela 2027: Dates, Route & Packages" : { absolute: "গঙ্গাসাগর মেলা ২০২৭: তারিখ, যাওয়ার পথ ও প্যাকেজ" },
    description,
    alternates: {
      canonical: PATHS[lang],
      languages: { "en-IN": PATHS.en, "bn-IN": PATHS.bn, "x-default": PATHS.en },
    },
    openGraph: { url: `${SITE_URL}${PATHS[lang]}`, title: c.crumb, description, locale: lang === "en" ? "en_IN" : "bn_IN", images: ogImages(PAGE_IMAGES.packages, c.crumb) },
  };
}
