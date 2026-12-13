import "server-only";
import { esc, sendTelegram, type TelegramButton } from "@/lib/integrations/telegram";
import { pageName } from "@/lib/page-names";
import { formatPhone } from "@/lib/phone";
import { sourceLabel, type WebsiteLead } from "./website-leads";

const when = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

const TRIGGER: Record<string, string> = {
  timer: "📝 Trip form (pop-up after 3 seconds)",
  exit: "📝 Trip form (pop-up when leaving)",
  rfi: "📝 Trip form (Plan my trip)",
  google_form: "📋 Google ad lead form",
  meta_form: "📋 Meta ad lead form",
};

/** "4 adults, 2 children" / "1 adult" / null */
export function peopleText(adults: number | null, children: number | null): string | null {
  const parts = [];
  if (adults) parts.push(`${adults} adult${adults === 1 ? "" : "s"}`);
  if (children) parts.push(`${children} child${children === 1 ? "" : "ren"}`);
  return parts.length ? parts.join(", ") : null;
}

/** The Telegram message for a website lead. Pure, so it can be tested. */
export function websiteLeadMessage(l: WebsiteLead, repeat = false): string {
  const form = l.trigger && TRIGGER[l.trigger];
  const tapped = form || (l.kind === "call" ? "📞 Call button" : "💬 WhatsApp button");
  const head = repeat ? `🔁 <b>Returning visitor</b> (tap ${l.repeatCount + 1})` : "🆕 <b>New website lead</b>";
  const people = peopleText(l.adults, l.children);
  const trip = [
    l.travelMonth ? `🗓 When: ${esc(l.travelMonth)}` : null,
    people ? `👨‍👩‍👧 People: ${esc(people)}` : null,
    l.fromCity ? `🏙 From: ${esc(l.fromCity)}` : null,
    l.hotel ? `🏨 Hotel: ${esc(l.hotel)}` : null,
    l.message ? `📝 Note: ${esc(l.message)}` : null,
  ].filter((line) => line !== null);
  return [
    `${head} · ${tapped}`,
    "",
    `👤 <b>${esc(l.name)}</b>`,
    `📱 ${esc(formatPhone(l.phoneE164))}`,
    l.email ? `✉️ ${esc(l.email)}` : null,
    l.packageName ? `🧳 Interested in: ${esc(l.packageName)}` : l.service === "cab" ? "🚗 Interested in: car rental" : null,
    ...trip,
    l.page ? `📄 Page: ${esc(pageName(l.page))}${pageName(l.page) !== l.page ? ` (${esc(l.page)})` : ""}` : null,
    `📣 Came from: ${esc(sourceLabel(l))}`,
    `🕒 ${esc(when(repeat ? l.lastTapAt : l.createdAt))}`,
    "",
    l.kind === "form"
      ? "They filled in the form inside our ad and are waiting for a call. Call them now."
      : form
        ? "They filled in the trip form and are opening WhatsApp now. Reply quickly."
      : l.kind === "call"
        ? "They were about to call us. Call them back if we missed it."
        : "They are opening WhatsApp now. Reply quickly.",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

/**
 * Sends the alert to the team group (TELEGRAM_CHAT_ID). Does nothing until the bot token and chat id
 * are set. Never throws: run it inside `after()`.
 */
export async function alertWebsiteLead(l: WebsiteLead, repeat = false): Promise<void> {
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!chat) return;
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const buttons: TelegramButton[] = [{ text: "WhatsApp them", url: `https://wa.me/${l.phoneE164.replace("+", "")}` }];
  if (site?.startsWith("https://")) buttons.push({ text: "Open dashboard", url: `${site}/dashboard` });
  await sendTelegram(chat, websiteLeadMessage(l, repeat), buttons);
}
