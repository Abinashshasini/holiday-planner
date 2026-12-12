import "server-only";

/** Telegram Bot API over plain fetch. Messages use HTML formatting; escape any user text with `esc()`. */

export function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export type TelegramButton = { text: string; url: string };

/**
 * Sends one message. Returns false (never throws) when the bot isn't configured or Telegram refuses,
 * so an alert can't break the request that triggered it.
 */
export async function sendTelegram(chatId: string, html: string, buttons: TelegramButton[] = []): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: html,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        ...(buttons.length ? { reply_markup: { inline_keyboard: [buttons] } } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // Status only: the response can echo the message, which contains customer details.
      console.error(`[telegram] sendMessage failed: HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[telegram] sendMessage error:", err instanceof Error ? err.name : "unknown");
    return false;
  }
}
