import { NextResponse } from "next/server";
import { generateAssistantReply } from "@/lib/ai";
import { createQaEntry, findBestQaMatch, getSiteData, incrementQaHit } from "@/lib/db";
import { sendTelegramMessage } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const update = await req.json();
    const msg = update?.message;
    const chatId = msg?.chat?.id ? String(msg.chat.id) : "";
    const text = typeof msg?.text === "string" ? msg.text.trim() : "";

    if (!chatId || !text) {
      return NextResponse.json({ ok: true });
    }

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://avtopulse-uz.vercel.app").replace(/\/$/, "");
    const miniAppButton = {
      inline_keyboard: [
        [
          {
            text: "Открыть AvtoPulse Mini App (Прайс в сумах и запись)",
            web_app: { url: `${baseUrl}/tg` },
          },
        ],
      ],
    };

    if (text.startsWith("/start") || text.startsWith("/menu")) {
      await sendTelegramMessage(
        chatId,
        "Добро пожаловать в AvtoPulse Servis (Ташкент). Откройте Mini App для записи на сервис и просмотра цен в сумах или напишите ваш вопрос прямо сюда.",
        miniAppButton
      );
      return NextResponse.json({ ok: true });
    }

    // Answer directly in Telegram using the same DB-first + Gemini 3.1 Flash Lite pipeline
    const dbMatch = await findBestQaMatch(text);
    if (dbMatch) {
      await incrementQaHit(dbMatch.id);
      await sendTelegramMessage(chatId, dbMatch.answer, miniAppButton);
      return NextResponse.json({ ok: true });
    }

    const { content, services } = await getSiteData();
    const aiReply = await generateAssistantReply(text, content, services);
    await createQaEntry({ question: text, answer: aiReply.answer, source: aiReply.provider });
    await sendTelegramMessage(chatId, aiReply.answer, miniAppButton);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Telegram webhook error:", err);
    return NextResponse.json({ ok: true });
  }
}
