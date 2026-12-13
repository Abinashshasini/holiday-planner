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

/** UPI for the 10% advance. If either changes, regenerate QR_PATH in UpiPay.tsx. */
export const UPI_ID = "pos.11405278@indus";
export const UPI_NAME = "Holiday Planner Tours And Travels";
export const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&cu=INR`;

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

export type Faq = { q: string; a: string };

/** Shown on the homepage and in its FAQ structured data, so the two always match. */
export const FAQS: Faq[] = [
  {
    q: "How do I book?",
    a: "Call or WhatsApp us with your dates, how many people, and where you want to go. Between 9 AM and 9 PM we usually reply within an hour with a day-by-day plan and one clear price. Pay a 10% advance to confirm, and we send your tour and hotel vouchers on WhatsApp.",
  },
  {
    q: "How do I pay?",
    a: "Pay the 10% advance by UPI (the ID and QR code are at the bottom of every page) or by bank transfer, only after we confirm your booking on WhatsApp. The rest is paid closer to your travel date, as written in your booking confirmation.",
  },
  {
    q: "What if I cancel?",
    a: "7 days or more before the trip: we refund your advance, minus any hotel or permit costs we can't get back. 3 to 6 days before: 50% of the total is not refundable. Less than 3 days or no-show: no refund, but we try to move your trip to new dates at no extra charge. Tell us by WhatsApp or phone.",
  },
  {
    q: "Can I change the plan?",
    a: "Yes. Every package is a starting point. We change days, hotels and places to suit your dates, your budget and the people travelling, including elderly parents and small children.",
  },
  {
    q: "What does the car rate include?",
    a: "An AC car with driver for the hours and kilometres shown (8 hrs / 80 km or 12 hrs / 120 km). Fuel and the driver's allowance are included. Tolls and parking are extra, paid as you go. Beyond the included time or distance, the extra-km and extra-hour rates in our rate table apply, plus a night charge if the driver stays overnight. Rates can be higher in peak season (Rath Yatra, Dec–Jan).",
  },
  {
    q: "What is included in a tour package?",
    a: "Each package page lists what is and isn't included. Usually that is hotels, a private AC car with driver, breakfast and sightseeing. Train or flight tickets, entry tickets, boat rides and personal expenses are usually not included.",
  },
  {
    q: "Where do you pick us up?",
    a: "Bhubaneswar airport, Bhubaneswar or Puri railway station, or your hotel. You get the driver's name, number and car details a day before, and we meet you on arrival.",
  },
  {
    q: "Can everyone go inside the Jagannath Temple in Puri?",
    a: "Only Hindus may enter the Jagannath Temple. Mobile phones, cameras and leather items are not allowed inside, so leave them in the car or at the deposit counter, and dress modestly. We plan your darshan time to avoid the longest queues.",
  },
  {
    q: "When is the best time to visit Odisha?",
    a: "October to March is cool and pleasant, and the best time for most trips. April to June is hot, and July to September brings heavy rain. Rath Yatra in Puri falls in June or July, and hotels fill up early that week.",
  },
  {
    q: "Do you arrange Gangasagar trips?",
    a: "Yes. We plan Gangasagar Mela trips for Makar Sankranti, with transport, stay and help with the crowds. See our Gangasagar page or WhatsApp us for dates and prices.",
  },
];

/** Photos for the tops of inner pages (the same ones the old pages used). */
export const PAGE_IMAGES = {
  odisha: `${CLD}/v1773506046/odisha-desktop_s0n0fu.webp`,
  packages: `${CLD}/v1773502340/Gemini_Generated_Image_754xh8754xh8754x_1_mxlrmz.png`,
  tours: `${CLD}/v1774025123/Gemini_Generated_Image_m0k7pom0k7pom0k7_vzis4q.webp`, // Tour packages page
  cars: `${CLD}/v1773503526/Gemini_Generated_Image_rac3l0rac3l0rac3_ztsxhq.webp`,
  destinations: `${CLD}/v1775908432/jrc3niu3korvggd6bjtm_q8jeih.webp`,
  contact: `${CLD}/v1775908432/jrc3niu3korvggd6bjtm_q8jeih.webp`,
  konark: `${CLD}/v1775905333/gvt0v4pvbeklidmrphvk_rvohcy.webp`,
  lingaraj: `${CLD}/v1797054599/cqpet9r6amzgfrdd6ajr_zb0pq9.webp`,
  about: `${CLD}/v1797054513/kwrdyrrkfanxdobdqibj_heg7i3.webp`, // Konark Sun Temple
} as const;

/**
 * Share-preview image (WhatsApp, Facebook) for a page: its hero photo cropped to 1200×630 by Cloudinary,
 * or the default brand card from src/app/opengraph-image.tsx.
 */
export function ogImages(photo?: string, alt = SITE_NAME) {
  if (photo?.includes("res.cloudinary.com") && photo.includes("/upload/")) {
    return [{ url: photo.replace("/upload/", "/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/"), width: 1200, height: 630, alt }];
  }
  return [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt }];
}
