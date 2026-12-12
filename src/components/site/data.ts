// One place for the public site's contact details and fixed content.
// Change the number here and it changes everywhere (links, footer, structured data).

export const SITE_URL = "https://www.holidayplanner.agency";
export const SITE_NAME = "Holiday Planner";

export const PHONE_DISPLAY = "+91 98611 51591";
export const PHONE_E164 = "+919861151591";
export const EMAIL = "holidayplannertravel@gmail.com";
export const HOURS = "9 AM – 9 PM, every day";

export const ADDRESS = {
  street: "Kunja Patana Sahi, Goshagareswar Chhak, Ratha Road, Old Town",
  city: "Bhubaneswar",
  region: "Odisha",
  postalCode: "751002",
  country: "IN",
};

/** WhatsApp link to the one business number, optionally with a ready-made first message. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${PHONE_E164.replace("+", "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const telLink = `tel:${PHONE_E164}`;

export type CarRate = {
  name: string;
  seats: string;
  day8: string; // 8 hrs / 80 km
  day12: string; // 12 hrs / 120 km
  extraKm: string;
  extraHr: string;
  night: string;
};

/** Day rates for cars with driver (driver allowance included). */
export const CAR_RATES: CarRate[] = [
  { name: "Hyundai Xcent", seats: "4", day8: "₹1,800", day12: "₹2,200", extraKm: "₹11", extraHr: "₹100", night: "₹250" },
  { name: "Swift Dzire", seats: "4", day8: "₹1,900", day12: "₹2,300", extraKm: "₹12", extraHr: "₹150", night: "₹250" },
  { name: "Honda Amaze", seats: "4", day8: "₹2,000", day12: "₹2,500", extraKm: "₹13", extraHr: "₹150", night: "₹250" },
  { name: "Toyota Etios", seats: "4", day8: "₹2,100", day12: "₹2,600", extraKm: "₹12", extraHr: "₹150", night: "₹250" },
  { name: "Innova Crysta", seats: "7", day8: "₹3,200", day12: "₹4,100", extraKm: "₹18", extraHr: "₹200", night: "₹400" },
];

export type Vehicle = { name: string; seats: number; image: string; note?: string };

const CLD = "https://res.cloudinary.com/dcudnuu04/image/upload";

/** Wedding and luxury cars (4 guests + driver). */
export const LUXURY_CARS: Vehicle[] = [
  { name: "Audi A6", seats: 4, image: `${CLD}/v1773410028/audi-a6_anxokx.jpg`, note: "₹11,000 for 8 hrs / 80 km · ₹13,000 for 12 hrs / 120 km" },
  { name: "Audi A4", seats: 4, image: `${CLD}/v1773410029/audi-a4_heh37a.jpg` },
  { name: "Hyundai Elantra", seats: 4, image: `${CLD}/v1773410023/hyundai-elantra_qf0zht.webp` },
  { name: "Honda City", seats: 4, image: `${CLD}/v1773410022/honda-cty_kkq4na.jpg` },
  { name: "Hyundai Verna", seats: 4, image: `${CLD}/v1773410024/hyundai-verna_xsp2wl.jpg` },
];

/** Group vehicles: AC, push-back seats, luggage space. */
export const GROUP_VEHICLES: Vehicle[] = [
  { name: "Toyota Innova Crysta", seats: 7, image: `${CLD}/v1773410027/inova-crysta_pi91nq.jpg`, note: "₹3,200 for 8 hrs / 80 km" },
  { name: "Force Tempo Traveller", seats: 12, image: `${CLD}/v1773410027/17-force_lfiihk.jpg` },
  { name: "Force Tempo Traveller", seats: 17, image: `${CLD}/v1773410027/17-force_lfiihk.jpg` },
  { name: "Tata Winger", seats: 26, image: `${CLD}/v1773410028/tata-winger_xi5pni.jpg` },
  { name: "Force Traveller", seats: 30, image: `${CLD}/v1773410027/17-force_lfiihk.jpg` },
];

export type Review = { name: string; trip: string; text: string };

export const REVIEWS: Review[] = [
  {
    name: "Priya Jena",
    trip: "Golden Triangle Tour",
    text: "The hotels were comfortable, the guide gave excellent historical context, and the pace suited our family. Highly recommended.",
  },
  {
    name: "Anita Das",
    trip: "Odisha Family Tour",
    text: "Our family trip was flawless. The children enjoyed it, the hotels were family-friendly and the driver was patient. Rest and sightseeing were perfectly balanced.",
  },
  {
    name: "Arjun Singh",
    trip: "Puri & Gangasagar Tour",
    text: "Spiritually moving, and the logistics were managed professionally. Ferry timings were tight on our day, so confirm boat timings in advance.",
  },
];

export type Faq = { q: string; a: string };

/** Shown on the homepage and in its FAQ structured data, so the two always match. */
export const FAQS: Faq[] = [
  {
    q: "How do I pay?",
    a: "Pay a 10% advance by UPI or bank transfer to confirm a tour or a car. The rest is paid closer to your travel date.",
  },
  {
    q: "Can I change the plan?",
    a: "Yes. Every package is a starting point. We change days, hotels and places to suit your dates and budget.",
  },
  {
    q: "Where do you pick us up?",
    a: "Bhubaneswar airport, Bhubaneswar or Puri railway station, or your hotel.",
  },
  {
    q: "What if I cancel?",
    a: "Cancel 7 days or more before the journey for a near-full refund. For last-minute changes we try to move your trip to new dates at no extra cost.",
  },
];

/** Photos for the tops of inner pages (the same ones the old pages used). */
export const PAGE_IMAGES = {
  odisha: `${CLD}/v1773506046/odisha-desktop_s0n0fu.webp`,
  packages: `${CLD}/v1773502340/Gemini_Generated_Image_754xh8754xh8754x_1_mxlrmz.png`,
  cars: `${CLD}/v1773503526/Gemini_Generated_Image_rac3l0rac3l0rac3_ztsxhq.webp`,
  destinations: `${CLD}/v1775908432/jrc3niu3korvggd6bjtm_q8jeih.webp`,
  contact: `${CLD}/v1773503637/Gemini_Generated_Image_ss7zkqss7zkqss7z_bbfwy7.webp`,
  konark: `${CLD}/v1775905333/gvt0v4pvbeklidmrphvk_rvohcy.webp`,
  lingaraj: `${CLD}/v1775905333/cqpet9r6amzgfrdd6ajr_zb0pq9.webp`,
} as const;
