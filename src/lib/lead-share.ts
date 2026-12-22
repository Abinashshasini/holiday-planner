import "server-only";
import { pageName } from "@/lib/page-names";
import { formatPhone } from "@/lib/phone";
import { sourceLabel, type WebsiteLead } from "./website-leads";
import { peopleText } from "./website-leads-alert";

/**
 * Lead details to hand over to a sales person: as a WhatsApp message (one lead, or several in one
 * message) and as a CSV file that opens in Excel or Google Sheets. Pure, so it can be tested.
 */

const when = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

const HOW: Record<string, string> = {
  timer: "Trip form (3-second pop-up)",
  exit: "Trip form (leaving pop-up)",
  rfi: "Trip form (Plan my trip)",
  google_form: "Google ad lead form",
  meta_form: "Meta ad lead form",
};

/** "Trip form (Plan my trip)" / "WhatsApp button" / "Call button" */
export function howLabel(l: Pick<WebsiteLead, "trigger" | "kind">): string {
  return (l.trigger && HOW[l.trigger]) || (l.kind === "call" ? "Call button" : "WhatsApp button");
}

/** What they want: the package, car rental, or the page they were on. */
export function interestLabel(l: Pick<WebsiteLead, "packageName" | "service" | "page">): string {
  return l.packageName ?? (l.service === "cab" ? "Car rental" : l.page ? pageName(l.page) : "Website");
}

/** "Jan 2027 · 2 adults, 1 child · from Kolkata · 3 star hotel" or "" */
export function tripLine(l: Pick<WebsiteLead, "travelMonth" | "adults" | "children" | "fromCity" | "hotel">): string {
  return [l.travelMonth, peopleText(l.adults, l.children), l.fromCity ? `from ${l.fromCity}` : null, l.hotel ? `hotel: ${l.hotel}` : null]
    .filter(Boolean)
    .join(" · ");
}

/** The lines for one lead (no heading). */
function leadLines(l: WebsiteLead): string[] {
  const trip = tripLine(l);
  return [
    `Name: ${l.name}`,
    `Mobile: ${formatPhone(l.phoneE164)}`,
    l.email ? `Email: ${l.email}` : "",
    `Interested in: ${interestLabel(l)}`,
    trip ? `Trip: ${trip}` : "",
    l.message ? `Note: ${l.message}` : "",
    `Came from: ${sourceLabel(l)}`,
    `Last contact: ${when(l.lastTapAt)}`,
    `WhatsApp: https://wa.me/${l.phoneE164.replace("+", "")}`,
  ].filter(Boolean);
}

/** The details under a lead's name (for numbered lists built in the browser). */
export function leadDetailText(l: WebsiteLead): string {
  return leadLines(l).slice(1).join("\n");
}

/** One lead as a WhatsApp message to the sales person. */
export function leadShareText(l: WebsiteLead): string {
  return ["*New lead · Holiday Planner*", "", ...leadLines(l)].join("\n");
}

/** Several leads in one WhatsApp message, numbered. */
export function leadsShareText(leads: WebsiteLead[], now = new Date()): string {
  const day = now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
  const blocks = leads.map((l, i) => [`*${i + 1}. ${l.name}*`, ...leadLines(l).slice(1)].join("\n"));
  return [`*${leads.length} lead${leads.length === 1 ? "" : "s"} · Holiday Planner · ${day}*`, ...blocks].join("\n\n");
}

const CSV_HEADER = [
  "First contact",
  "Last contact",
  "Name",
  "Mobile",
  "Email",
  "How",
  "Interested in",
  "Travel month",
  "Adults",
  "Children",
  "Travelling from",
  "Hotel",
  "Note",
  "Came from",
  "Page",
  "Status",
  "Sales notes",
  // For booking tracking: sales fill the two booking columns; the rest come from the ad click
  // (Google Ads → Goals → Uploads, conversion "Tour booked").
  "Booking date",
  "Booking value (Rs)",
  "Campaign",
  "Ad group",
  "Keyword",
  "Google click ID",
];

/** "98611 51591": the 10-digit number, so Excel doesn't read "+91…" as a formula. */
function localNumber(e164: string): string {
  const d = e164.replace(/^\+91/, "").replace(/\D/g, "");
  return d.length === 10 ? `${d.slice(0, 5)} ${d.slice(5)}` : e164;
}

/** Excel-safe CSV cell: quoted, and text that starts like a formula is neutralised. */
function cell(v: string | number | null | undefined): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Leads as CSV for Excel / Google Sheets, with empty "Status" and "Sales notes" columns for the sales
 * person. Starts with a byte-order mark so Excel reads ₹ and names in Odia/Bengali correctly.
 */
export function leadsCsv(leads: WebsiteLead[]): string {
  const rows = leads.map((l) =>
    [
      when(l.createdAt),
      when(l.lastTapAt),
      l.name,
      localNumber(l.phoneE164),
      l.email,
      howLabel(l),
      interestLabel(l),
      l.travelMonth,
      l.adults,
      l.children,
      l.fromCity,
      l.hotel,
      l.message,
      sourceLabel(l),
      l.page,
      "",
      "",
      "",
      "",
      l.utmCampaign,
      l.utmContent,
      l.utmTerm,
      l.gclid,
    ]
      .map(cell)
      .join(","),
  );
  return "﻿" + [CSV_HEADER.map(cell).join(","), ...rows].join("\r\n") + "\r\n";
}
