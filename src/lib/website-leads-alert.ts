import "server-only";
import { esc, sendTelegram } from "@/lib/integrations/telegram";
import { formatPhone } from "@/lib/phone";
import { sourceLabel, type WebsiteLead } from "./website-leads";

/** The Telegram message for a new website lead. Pure, so it can be tested. */
export function websiteLeadMessage(l: WebsiteLead): string {
  const what = l.kind === "call" ? "📞 Call" : "💬 WhatsApp";
  return [
    `🆕 <b>Website lead</b> · ${what}`,
    `<b>${esc(l.name)}</b> · ${esc(formatPhone(l.phoneE164))}`,
    l.packageName ? esc(l.packageName) : null,
    `From: ${esc(sourceLabel(l))}${l.page ? ` · page ${esc(l.page)}` : ""}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Sends the alert to the team group (TELEGRAM_CHAT_ID). Does nothing until the bot token and chat id
 * are set. Never throws: run it inside `after()`.
 */
export async function alertWebsiteLead(l: WebsiteLead): Promise<void> {
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!chat) return;
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  await sendTelegram(chat, websiteLeadMessage(l), site ? [{ text: "Open dashboard", url: `${site}/dashboard` }] : []);
}
