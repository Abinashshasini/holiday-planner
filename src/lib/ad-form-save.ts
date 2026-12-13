import "server-only";
import { after } from "next/server";
import type { Db } from "@/lib/db/types";
import { normalizePhone } from "@/lib/phone";
import { alertWebsiteLead } from "./website-leads-alert";
import { saveWebsiteLead, unsavedLead, WebsiteLeadError, type WebsiteLeadInput } from "./website-leads";

/**
 * Saves a lead from an ad's lead form and alerts Telegram (after the response). If the database is
 * down, the Telegram alert still goes out and the caller is told to answer "try again later"
 * (Google retries on 5xx; Make can be set to retry), so nothing is lost.
 */
export async function saveAdFormLead(db: Db, input: WebsiteLeadInput): Promise<"saved" | "duplicate" | "invalid" | "unsaved"> {
  try {
    const r = await saveWebsiteLead(db, input);
    if (r.kind === "duplicate") return "duplicate";
    after(() => alertWebsiteLead(r.lead, r.kind === "repeat"));
    return "saved";
  } catch (err) {
    if (err instanceof WebsiteLeadError) return "invalid";
    console.error("[ad-form lead] database write failed:", err instanceof Error ? err.name : "unknown");
    const phoneE164 = normalizePhone(input.phone);
    if (phoneE164) {
      const lead = unsavedLead({
        kind: input.kind,
        name: input.name,
        phoneE164,
        trigger: input.trigger ?? null,
        email: input.email ?? null,
        packageName: input.packageName ?? null,
        travelMonth: input.travelMonth ?? null,
        adults: input.adults ?? null,
        fromCity: input.fromCity ?? null,
        hotel: input.hotel ?? null,
        message: input.message ?? null,
        utmSource: input.utmSource ?? null,
        utmMedium: input.utmMedium ?? null,
        utmCampaign: input.utmCampaign ?? null,
        utmContent: input.utmContent ?? null,
        gclid: input.gclid ?? null,
      });
      after(() => alertWebsiteLead(lead));
    }
    return "unsaved";
  }
}
