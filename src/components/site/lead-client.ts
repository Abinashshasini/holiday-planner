import { beacon, campaignSummary } from "./track";

/**
 * Browser helpers shared by the WhatsApp/Call pop-up (Tracking.tsx) and the trip form (TripForm.tsx).
 */

const CONTACT_KEY = "hp_contact";

/** The name and number this browser already gave us, so we don't ask again. */
export function savedContact(): { name: string; phone: string } | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONTACT_KEY) ?? "null");
    return c && typeof c.name === "string" && typeof c.phone === "string" ? c : null;
  } catch {
    return null;
  }
}

export function saveContact(name: string, phone: string) {
  try {
    localStorage.setItem(CONTACT_KEY, JSON.stringify({ name, phone }));
  } catch {}
}

/** Checks the name and number; returns the 10-digit number, or error messages. */
export function checkContact(nameRaw: string, phoneRaw: string): { name: string; phone: string; errors: { name?: string; phone?: string } } {
  const name = nameRaw.trim();
  const phone = phoneRaw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const errors: { name?: string; phone?: string } = {};
  if (name.length < 2) errors.name = "Please write your name.";
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = "Please write a 10-digit mobile number.";
  return { name, phone, errors };
}

/** Saves the lead. Returns the short reference ("W-3F9A2C") or null if it couldn't be saved in time. */
export async function postLead(body: Record<string, unknown>, timeoutMs: number): Promise<string | null> {
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { ref?: string | null };
    return json.ref ?? null;
  } catch {
    return null;
  }
}

/** Counts a WhatsApp/Call tap and what happened: left their number, skipped, or closed the pop-up. */
export function logClick(kind: "whatsapp" | "call", outcome: "lead" | "skipped" | "closed", packageSlug?: string) {
  beacon("/api/click", { type: kind, outcome, page: window.location.pathname, packageSlug, ...campaignSummary() });
}
