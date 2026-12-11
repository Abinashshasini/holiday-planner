// Types, labels and DEMO data for the CRM UI.
// Everything here is mock data so the screens can be reviewed before the
// database exists (see docs/crm/PLAN.md). Replace with Drizzle queries later.

import type { LeadAnswerField, PlaybookItemI18n } from "@/lib/db/schema";
import { DEFAULT_PLAYBOOKS } from "@/lib/playbooks/defaults";

export type Service = "package" | "cab";
export const SERVICE_LABEL: Record<Service, string> = { package: "Tour package", cab: "Car rental" };

/** One line about what the lead wants, for lists: the package, or the car route. */
export function leadSummary(l: Pick<Lead, "service" | "packageName" | "pickupCity" | "dropCity">): string | undefined {
  if (l.service === "cab") {
    const route = [l.pickupCity, l.dropCity].filter(Boolean).join(" → ");
    return `Car rental${route ? ` · ${route}` : ""}`;
  }
  return l.packageName;
}

export type Status =
  | "new"
  | "contacted"
  | "qualified"
  | "quotation_sent"
  | "negotiation"
  | "booked"
  | "lost"
  | "junk";

export type Channel = "meta_form" | "website_form" | "whatsapp" | "manual";
export type Role = "admin" | "sales";

export type Rep = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
  inRotation: boolean;
  telegramChatId?: string;
};

export type Attribution = {
  source?: string;
  medium?: string;
  campaign?: string;
  adName?: string;
  landingPage?: string;
  hasGclid?: boolean;
  hasFbclid?: boolean;
  metaLeadId?: string;
};

export type Lead = {
  id: string;
  ref: string;
  createdAt: number;
  channel: Channel;
  /** Tour package (default) or car rental. */
  service: Service;
  foundVia?: string;
  name: string;
  phone: string; // E.164
  email?: string;
  packageName?: string;
  tripType?: string;
  groupSize?: string; // free text (e.g. from a Meta form)
  adults?: number;
  children?: number;
  travelMonth?: string;
  preferredDate?: string; // YYYY-MM-DD, arrival
  budget?: string;
  hotelCategory?: string;
  pickupCity?: string; // arrival / pickup place
  dropCity?: string; // car rental: where to
  pickupTime?: string; // car rental: HH:MM
  tripDays?: number; // car rental: days
  message?: string;
  status: Status;
  assignedTo: string;
  nextFollowUpAt?: number;
  firstContactedAt?: number;
  lostReason?: string;
  junkReason?: string;
  bookingValue?: number;
  travelDate?: string;
  chatReceived: boolean;
  duplicateOf?: string;
  attribution: Attribution;
  answers: Record<string, string>;
};

export type ActivityType =
  | "created"
  | "note"
  | "call"
  | "whatsapp"
  | "status"
  | "assign"
  | "follow_up"
  | "answer"
  | "duplicate";

export type Activity = {
  id: string;
  leadId: string;
  actorId: string | null; // null = system
  type: ActivityType;
  body: string;
  at: number;
};

export type LeadField =
  | "packageName"
  | "dropCity"
  | "pickupTime"
  | "tripDays"
  | "adults"
  | "children"
  | "preferredDate"
  | "travelMonth"
  | "groupSize"
  | "budget"
  | "hotelCategory"
  | "pickupCity"
  | "tripType";

export type PlaybookItem = {
  id: string;
  kind: "question" | "section" | "task";
  text: string; // English; other languages in i18n
  i18n?: PlaybookItemI18n;
  tip?: string;
  answerType?: "text" | "choice" | "number" | "date" | "time";
  options?: string[];
  mapsTo?: LeadField;
  requiredFor?: Status;
};

export type Playbook = {
  id: string;
  name: string;
  active: boolean;
  conditions: { channels: Channel[]; statuses: Status[]; tripTypes: string[]; services?: Service[] };
  items: PlaybookItem[];
};

export type Settings = {
  businessPhone: string;
  whatsappNumber: string;
  businessHoursStart: string;
  businessHoursEnd: string;
  newLeadCap: number;
  telegramGroupId: string;
  lostReasons: string[];
  junkReasons: string[];
  whatsappTemplate: string;
};

// ─── Labels ────────────────────────────────────────────────────────────────

export const STATUS_LABEL: Record<Status, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  quotation_sent: "Quotation sent",
  negotiation: "Negotiation",
  booked: "Booked",
  lost: "Lost",
  junk: "Junk",
};

export const STATUS_STYLE: Record<Status, string> = {
  new: "bg-blue-50 text-blue-800 ring-blue-200",
  contacted: "bg-sky-50 text-sky-800 ring-sky-200",
  qualified: "bg-violet-50 text-violet-800 ring-violet-200",
  quotation_sent: "bg-amber-50 text-amber-800 ring-amber-200",
  negotiation: "bg-orange-50 text-orange-800 ring-orange-200",
  booked: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  lost: "bg-slate-100 text-slate-700 ring-slate-200",
  junk: "bg-slate-100 text-slate-500 ring-slate-200",
};

export const STATUS_DOT: Record<Status, string> = {
  new: "bg-blue-500",
  contacted: "bg-sky-500",
  qualified: "bg-violet-500",
  quotation_sent: "bg-amber-500",
  negotiation: "bg-orange-500",
  booked: "bg-emerald-500",
  lost: "bg-zinc-400",
  junk: "bg-zinc-300",
};

export const CHANNEL_LABEL: Record<Channel, string> = {
  meta_form: "Instagram form",
  website_form: "Website form",
  whatsapp: "WhatsApp",
  manual: "Manual",
};

export const PIPELINE: Status[] = [
  "new",
  "contacted",
  "qualified",
  "quotation_sent",
  "negotiation",
  "booked",
];

export const OPEN_STATUSES: Status[] = [
  "new",
  "contacted",
  "qualified",
  "quotation_sent",
  "negotiation",
];

export const FOUND_VIA = [
  "Google",
  "Meta / Instagram",
  "Referral",
  "Walk-in",
  "Repeat customer",
  "Other",
];

export const PACKAGES = [
  "Puri–Konark–Chilika 3N/4D",
  "Puri Jagannath Darshan 2N/3D",
  "Odisha Family Tour 5N/6D",
  "Satkosia Wildlife 2N/3D",
  "Puri + Gangasagar Pilgrimage 5N/6D",
  "Kolkata + Gangasagar 3N/4D",
];

export const TRIP_TYPES = ["Pilgrimage", "Family", "Honeymoon", "Wildlife", "Weekend", "Group"];

export const FIELD_LABEL: Record<LeadField, string> = {
  packageName: "Package / places",
  dropCity: "Drop place",
  pickupTime: "Pickup time",
  tripDays: "Days",
  adults: "Adults",
  children: "Children",
  preferredDate: "Arrival date",
  travelMonth: "Travel month",
  groupSize: "Group size",
  budget: "Budget",
  hotelCategory: "Hotel category",
  pickupCity: "Pickup city",
  tripType: "Trip type",
};

/** Which statuses a lead can move to from its current one. */
export function allowedNext(status: Status, role: Role): Status[] {
  if (status === "booked") return [];
  if (status === "lost" || status === "junk") return role === "admin" ? ["contacted"] : [];
  const i = PIPELINE.indexOf(status);
  return [...PIPELINE.slice(i + 1), "lost", "junk"];
}

// ─── Formatting (IST) ──────────────────────────────────────────────────────

const TZ = "Asia/Kolkata";

export function istDay(ts: number): string {
  return new Date(ts).toLocaleDateString("en-CA", { timeZone: TZ });
}

export function fmtDateTime(ts: number): string {
  return new Date(ts).toLocaleString("en-IN", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("en-IN", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(ts: number, now: number): string {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} d ago`;
}

export function fmtPhone(e164: string): string {
  const d = e164.replace(/\D/g, "").slice(-10);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

export function fmtMoney(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

export function normalizePhone(input: string): string | null {
  const d = input.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}

// ─── Demo data ─────────────────────────────────────────────────────────────

export const DEMO_REPS: Rep[] = [
  { id: "u-admin", name: "Owner", email: "owner@holidayplanner.agency", phone: "+919861151591", role: "admin", active: true, inRotation: false },
  { id: "u-priya", name: "Priya", email: "priya@holidayplanner.agency", phone: "+919000000001", role: "sales", active: true, inRotation: true, telegramChatId: "111111" },
  { id: "u-rahul", name: "Rahul", email: "rahul@holidayplanner.agency", phone: "+919000000002", role: "sales", active: true, inRotation: true, telegramChatId: "222222" },
  { id: "u-sneha", name: "Sneha", email: "sneha@holidayplanner.agency", phone: "+919000000003", role: "sales", active: true, inRotation: true },
];

export const DEFAULT_SETTINGS: Settings = {
  businessPhone: "+91 98611 51591",
  whatsappNumber: "+91 98611 51591",
  businessHoursStart: "09:00",
  businessHoursEnd: "21:00",
  newLeadCap: 5,
  telegramGroupId: "",
  lostReasons: ["Price", "Dates changed", "Booked elsewhere", "No response", "Just exploring", "Other"],
  junkReasons: ["Spam", "Test", "Wrong number", "Duplicate", "Not a real enquiry"],
  whatsappTemplate:
    "Hi {name}, this is {rep} from Holiday Planner about your {package} enquiry ({ref}). When is a good time to talk?",
};

/** Lead column names used by the database (snake_case) → the screen's Lead fields. */
const FIELD_FROM_DB: Record<LeadAnswerField, LeadField> = {
  package_name: "packageName",
  drop_city: "dropCity",
  pickup_time: "pickupTime",
  trip_days: "tripDays",
  trip_type: "tripType",
  travel_month: "travelMonth",
  preferred_date: "preferredDate",
  adults: "adults",
  children: "children",
  group_size: "groupSize",
  budget: "budget",
  hotel_category: "hotelCategory",
  pickup_city: "pickupCity",
};

/** The agency's call process (same content the database is seeded with). */
export const DEMO_PLAYBOOKS: Playbook[] = DEFAULT_PLAYBOOKS.map((pb) => ({
  id: pb.key,
  name: pb.name,
  active: true,
  conditions: pb.conditions,
  items: pb.items.map(({ key, mapsTo, requiredForStatus, ...it }) => ({
    ...it,
    id: key,
    mapsTo: mapsTo ? FIELD_FROM_DB[mapsTo] : undefined,
    requiredFor: requiredForStatus,
  })),
}));

const H = 3600_000;
const D = 24 * H;

type Seed = Omit<Lead, "id" | "ref" | "createdAt" | "nextFollowUpAt" | "answers" | "chatReceived" | "service"> & {
  service?: Service;
  ageH: number;
  followUpInH?: number;
  chatReceived?: boolean;
  answers?: Record<string, string>;
};

const SEEDS: Seed[] = [
  { name: "Ananya Ghosh", phone: "+919830012345", channel: "meta_form", status: "new", assignedTo: "u-priya", ageH: 0.3, packageName: "Puri + Gangasagar Pilgrimage 5N/6D", tripType: "Pilgrimage", groupSize: "6 adults", travelMonth: "January", attribution: { source: "instagram", campaign: "IG – Gangasagar Mela 2027", adName: "Ferry video", metaLeadId: "1203847562" } },
  { name: "Rakesh Agarwal", phone: "+919339876543", channel: "website_form", status: "new", assignedTo: "u-rahul", ageH: 1.6, packageName: "Puri–Konark–Chilika 3N/4D", tripType: "Family", groupSize: "4", travelMonth: "December", message: "Need a quote for Christmas week, 2 kids.", attribution: { source: "google", medium: "cpc", campaign: "Search – Puri Packages – Kolkata", landingPage: "/packages/puri-konark-chilika", hasGclid: true } },
  { name: "Sunita Mishra", phone: "+917008123456", channel: "whatsapp", status: "new", assignedTo: "u-sneha", ageH: 26, packageName: "Puri Jagannath Darshan 2N/3D", tripType: "Pilgrimage", attribution: { source: "direct", landingPage: "/packages/puri-jagannath-darshan" } },
  { name: "Arjun Patel", phone: "+919825011223", channel: "meta_form", status: "contacted", assignedTo: "u-priya", ageH: 30, followUpInH: -3, packageName: "Odisha Family Tour 5N/6D", tripType: "Family", groupSize: "5", travelMonth: "February", chatReceived: true, attribution: { source: "instagram", campaign: "IG – Puri Family – Dec", adName: "Carousel beach" , metaLeadId: "1203841111" }, answers: { "fc-places": "Odisha Family Tour 5N/6D", "fc-adults": "3", "fc-children": "2" }, adults: 3, children: 2 },
  { name: "Meera Iyer", phone: "+919884055566", channel: "website_form", status: "qualified", assignedTo: "u-priya", ageH: 50, followUpInH: 2, packageName: "Puri–Konark–Chilika 3N/4D", tripType: "Honeymoon", groupSize: "2", travelMonth: "January", budget: "₹15,000–25,000", hotelCategory: "4★", attribution: { source: "google", medium: "cpc", campaign: "Search – Odisha Honeymoon", hasGclid: true, landingPage: "/packages/puri-konark-chilika" } },
  { name: "Debashis Sahoo", phone: "+919437022334", channel: "manual", foundVia: "Referral", status: "quotation_sent", assignedTo: "u-rahul", ageH: 70, followUpInH: 5, packageName: "Satkosia Wildlife 2N/3D", tripType: "Wildlife", groupSize: "8", travelMonth: "January", attribution: {} },
  { name: "Kavita Sharma", phone: "+919910203040", channel: "meta_form", status: "negotiation", assignedTo: "u-sneha", ageH: 96, followUpInH: -20, packageName: "Kolkata + Gangasagar 3N/4D", tripType: "Pilgrimage", groupSize: "12", travelMonth: "January", budget: "₹8,000–15,000", attribution: { source: "instagram", campaign: "IG – Gangasagar Mela 2027", adName: "Ferry video", metaLeadId: "1203849999" } },
  { name: "Vikram Singh", phone: "+919811122233", channel: "website_form", status: "booked", assignedTo: "u-rahul", ageH: 240, packageName: "Odisha Family Tour 5N/6D", tripType: "Family", groupSize: "4", bookingValue: 62000, travelDate: "2026-12-26", attribution: { source: "google", medium: "cpc", campaign: "Search – Puri Packages – Kolkata", hasGclid: true } },
  { name: "Pooja Das", phone: "+918017766554", channel: "meta_form", status: "booked", assignedTo: "u-priya", ageH: 300, packageName: "Puri + Gangasagar Pilgrimage 5N/6D", tripType: "Pilgrimage", groupSize: "6", bookingValue: 84000, travelDate: "2027-01-12", attribution: { source: "instagram", campaign: "IG – Gangasagar Mela 2027", metaLeadId: "1203840000" } },
  { name: "Sanjay Rout", phone: "+919777012121", channel: "whatsapp", status: "lost", lostReason: "Booked elsewhere", assignedTo: "u-sneha", ageH: 180, packageName: "Puri–Konark–Chilika 3N/4D", attribution: { source: "direct" } },
  { name: "Test Lead", phone: "+919999999999", channel: "website_form", status: "junk", junkReason: "Test", assignedTo: "u-rahul", ageH: 12, attribution: {} },
  { name: "Nikhil Jain", phone: "+919820099887", channel: "meta_form", status: "contacted", assignedTo: "u-rahul", ageH: 20, followUpInH: 4, packageName: "Puri Jagannath Darshan 2N/3D", tripType: "Pilgrimage", groupSize: "3", attribution: { source: "instagram", campaign: "IG – Puri Family – Dec", metaLeadId: "1203845555" } },
  { name: "Bikash Behera", phone: "+919437011122", channel: "manual", foundVia: "Phone call", service: "cab", status: "new", assignedTo: "u-sneha", ageH: 0.8, groupSize: "5", pickupCity: "Bhubaneswar airport", dropCity: "Puri", preferredDate: "2026-12-12", pickupTime: "07:30", tripDays: 2, attribution: {}, answers: { "cr-people": "5", "cr-from": "Bhubaneswar airport", "cr-to": "Puri", "cr-date": "2026-12-12", "cr-time": "07:30", "cr-days": "2" } },
  { name: "Farhan Ali", phone: "+919433344455", channel: "meta_form", status: "new", assignedTo: "u-priya", ageH: 9, packageName: "Kolkata + Gangasagar 3N/4D", tripType: "Pilgrimage", attribution: { source: "instagram", campaign: "IG – Gangasagar Mela 2027", metaLeadId: "1203846666" } },
];

export function buildDemoData(now: number): { leads: Lead[]; activities: Activity[] } {
  const leads: Lead[] = [];
  const activities: Activity[] = [];
  SEEDS.forEach((s, i) => {
    const { ageH, followUpInH, chatReceived, answers, ...rest } = s;
    const id = `L${1000 + i}`;
    const createdAt = now - ageH * H;
    const lead: Lead = {
      ...rest,
      service: rest.service ?? "package",
      id,
      ref: `HP-2612-${String(42 + i).padStart(4, "0")}`,
      createdAt,
      nextFollowUpAt: followUpInH === undefined ? undefined : now + followUpInH * H,
      firstContactedAt: s.status === "new" ? undefined : createdAt + 0.5 * H,
      chatReceived: chatReceived ?? false,
      answers: answers ?? {},
    };
    leads.push(lead);
    activities.push({ id: `a-${id}-0`, leadId: id, actorId: null, type: "created", body: `Lead created from ${CHANNEL_LABEL[s.channel]}`, at: createdAt });
    activities.push({ id: `a-${id}-1`, leadId: id, actorId: null, type: "assign", body: `Assigned to ${DEMO_REPS.find((r) => r.id === s.assignedTo)?.name}`, at: createdAt + 1000 });
    if (s.status !== "new") {
      activities.push({ id: `a-${id}-2`, leadId: id, actorId: s.assignedTo, type: "call", body: "Call — Answered. Interested, wants itinerary on WhatsApp.", at: createdAt + 0.5 * H });
      activities.push({ id: `a-${id}-3`, leadId: id, actorId: s.assignedTo, type: "status", body: `New → ${STATUS_LABEL[s.status]}`, at: createdAt + 0.6 * H });
    }
    if (s.status === "booked") {
      activities.push({ id: `a-${id}-4`, leadId: id, actorId: s.assignedTo, type: "note", body: "Advance received. Hotels confirmed.", at: createdAt + 3 * D });
    }
  });
  // ~60 older, mostly closed leads so tables and charts look realistic (deterministic)
  const FIRST = ["Amit", "Sneha", "Ravi", "Pallavi", "Suresh", "Deepa", "Manoj", "Ritu", "Anil", "Kiran", "Sourav", "Priyanka", "Gaurav", "Neha", "Tapas", "Swati", "Rohit", "Bina", "Ashok", "Moumita"];
  const LAST = ["Das", "Sen", "Patra", "Nayak", "Gupta", "Roy", "Mohanty", "Verma", "Bose", "Panda", "Jena", "Chatterjee"];
  const CAMPAIGNS: { channel: Channel; campaign?: string; source?: string }[] = [
    { channel: "meta_form", campaign: "IG – Gangasagar Mela 2027", source: "instagram" },
    { channel: "meta_form", campaign: "IG – Puri Family – Dec", source: "instagram" },
    { channel: "website_form", campaign: "Search – Puri Packages – Kolkata", source: "google" },
    { channel: "website_form", campaign: "Search – Odisha Honeymoon", source: "google" },
    { channel: "whatsapp", source: "direct" },
    { channel: "manual" },
  ];
  const OUTCOMES: Status[] = ["booked", "lost", "lost", "lost", "junk", "booked", "lost", "negotiation", "quotation_sent", "lost"];
  const sales = DEMO_REPS.filter((r) => r.role === "sales");
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 60; i++) {
    const c = CAMPAIGNS[Math.floor(rnd() * CAMPAIGNS.length)];
    const status = OUTCOMES[Math.floor(rnd() * OUTCOMES.length)];
    const ageDays = 3 + Math.floor(rnd() * 58);
    const createdAt = now - ageDays * D - Math.floor(rnd() * 10) * H;
    const id = `L${1100 + i}`;
    const rep = sales[i % sales.length];
    const pkg = PACKAGES[Math.floor(rnd() * PACKAGES.length)];
    const open = status === "negotiation" || status === "quotation_sent";
    leads.push({
      id,
      service: "package",
      ref: `HP-${new Date(createdAt).toISOString().slice(2, 4)}${new Date(createdAt).toISOString().slice(5, 7)}-${String(i + 1).padStart(4, "0")}`,
      createdAt,
      channel: c.channel,
      foundVia: c.channel === "manual" ? FOUND_VIA[Math.floor(rnd() * 4)] : undefined,
      name: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`,
      phone: `+919${String(100000000 + Math.floor(rnd() * 899999999)).slice(0, 9)}`,
      packageName: pkg,
      tripType: pkg.includes("Gangasagar") || pkg.includes("Darshan") ? "Pilgrimage" : pkg.includes("Wildlife") ? "Wildlife" : "Family",
      status,
      assignedTo: rep.id,
      firstContactedAt: createdAt + (0.3 + rnd() * 5) * H,
      nextFollowUpAt: open ? now + Math.floor(rnd() * 72) * H : undefined,
      lostReason: status === "lost" ? DEFAULT_SETTINGS.lostReasons[Math.floor(rnd() * 5)] : undefined,
      junkReason: status === "junk" ? "Spam" : undefined,
      bookingValue: status === "booked" ? 18000 + Math.round(rnd() * 70) * 1000 : undefined,
      travelDate: status === "booked" ? new Date(createdAt + 20 * D).toISOString().slice(0, 10) : undefined,
      chatReceived: rnd() > 0.5,
      attribution: { source: c.source, campaign: c.campaign, hasGclid: c.source === "google", metaLeadId: c.channel === "meta_form" ? String(1203800000 + i) : undefined },
      answers: {},
    });
    activities.push({ id: `a-${id}-0`, leadId: id, actorId: null, type: "created", body: `Lead created from ${CHANNEL_LABEL[c.channel]}`, at: createdAt });
    activities.push({ id: `a-${id}-1`, leadId: id, actorId: rep.id, type: "status", body: `New → ${STATUS_LABEL[status]}`, at: createdAt + 2 * D });
  }
  // one linked duplicate
  activities.push({ id: "a-dup", leadId: "L1003", actorId: null, type: "duplicate", body: "Same number enquired again from Instagram form (Odisha Family Tour)", at: now - 5 * H });
  return { leads, activities };
}

export function fillTemplate(t: string, lead: Lead, repName: string): string {
  return t
    .replaceAll("{name}", lead.name.split(" ")[0])
    .replaceAll("{rep}", repName)
    .replaceAll("{package}", lead.packageName ?? "tour")
    .replaceAll("{ref}", lead.ref);
}

export function playbookMatches(pb: Playbook, lead: Pick<Lead, "channel" | "status" | "tripType" | "service">): boolean {
  if (!pb.active) return false;
  const c = pb.conditions;
  if (c.services?.length && !c.services.includes(lead.service)) return false;
  if (c.channels.length && !c.channels.includes(lead.channel)) return false;
  if (c.statuses.length && !c.statuses.includes(lead.status)) return false;
  if (c.tripTypes.length && !(lead.tripType && c.tripTypes.includes(lead.tripType))) return false;
  return true;
}
