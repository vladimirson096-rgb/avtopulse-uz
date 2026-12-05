import crypto from "node:crypto";

export interface VerifiedTgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

/**
 * Validates Telegram Mini App initData using official HMAC-SHA256 algorithm.
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string
): { valid: boolean; user: VerifiedTgUser | null } {
  if (!initData || !botToken) {
    return { valid: false, user: null };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, user: null };
  }

  const entries: string[] = [];
  for (const [k, v] of params.entries()) {
    if (k !== "hash") {
      entries.push(`${k}=${v}`);
    }
  }
  entries.sort();
  const dataCheckString = entries.join("\n");

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const a = Buffer.from(hash, "utf8");
  const b = Buffer.from(computedHash, "utf8");
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return { valid: false, user: null };
  }

  let user: VerifiedTgUser | null = null;
  const userRaw = params.get("user");
  if (userRaw) {
    try {
      user = JSON.parse(userRaw) as VerifiedTgUser;
    } catch {
      user = null;
    }
  }

  return { valid: true, user };
}

export async function sendTelegramMessage(chatId: string, text: string, replyMarkup?: unknown): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !chatId) return false;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    });
    return res.ok;
  } catch (err) {
    console.error("Telegram sendMessage failed:", err);
    return false;
  }
}

export async function sendTelegramBookingNotification(params: {
  id: number;
  clientName: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  source: string;
  telegramUserId?: string;
}): Promise<boolean> {
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  const sourceLabel = params.source === "telegram_mini_app" ? "Telegram Mini App" : "Сайт";

  const text = [
    `<b>Новая заявка #${params.id} (${sourceLabel})</b>`,
    `<b>Клиент:</b> ${escapeHtml(params.clientName)}`,
    `<b>Телефон:</b> <code>${escapeHtml(params.phone)}</code>`,
    params.carModel ? `<b>Авто:</b> ${escapeHtml(params.carModel)}` : null,
    params.serviceTitle ? `<b>Услуга:</b> ${escapeHtml(params.serviceTitle)}` : null,
    `<b>Сообщение:</b> ${escapeHtml(params.message)}`,
  ]
    .filter(Boolean)
    .join("\n");

  const sentToAdmin = adminChatId ? await sendTelegramMessage(adminChatId, text) : false;

  if (params.telegramUserId) {
    await sendTelegramMessage(
      params.telegramUserId,
      `Заявка #${params.id} принята в AvtoPulse Servis. Мастер свяжется по номеру ${escapeHtml(params.phone)}.`
    );
  }

  return sentToAdmin;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
