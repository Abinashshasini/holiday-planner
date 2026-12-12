import "server-only";
import { esc, sendTelegram, type TelegramButton } from "@/lib/integrations/telegram";
import { pageName } from "@/lib/page-names";
import { formatPhone } from "@/lib/phone";
import { sourceLabel, type WebsiteLead } from "./website-leads";

const when = (d: Date) =>
  d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** The Telegram message for a website lead. Pure, so it can be tested. */
export function websiteLeadMessage(l: WebsiteLead, repeat = false): string {
  const tapped = l.kind === "call" ? "📞 Call button" : "💬 WhatsApp button";
  const head = repeat ? `🔁 <b>Returning visitor</b> (tap ${l.repeatCount + 1})` : "🆕 <b>New website lead</b>";
  return [
    `${head} · ${tapped}`,
    "",
    `👤 <b>${esc(l.name)}</b>`,
    `📱 ${esc(formatPhone(l.phoneE164))}`,
    l.packageName ? `🧳 Interested in: ${esc(l.packageName)}` : l.service === "cab" ? "🚗 Interested in: car rental" : null,
    `📄 Page: ${esc(pageName(l.page))}${l.page && pageName(l.page) !== l.page ? ` (${esc(l.page)})` : ""}`,
    `📣 Came from: ${esc(sourceLabel(l))}`,
    `🕒 ${esc(when(repeat ? l.lastTapAt : l.createdAt))}`,
    "",
    l.kind === "call" ? "They were about to call us. Call them back if we missed it." : "They are opening WhatsApp now. Reply quickly.",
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
