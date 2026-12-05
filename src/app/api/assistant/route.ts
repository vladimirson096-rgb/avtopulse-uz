import { NextResponse } from "next/server";
import { generateAssistantReply } from "@/lib/ai";
import { createQaEntry, findBestQaMatch, getSiteData, incrementQaHit } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const question = typeof body?.question === "string" ? body.question.trim() : "";

    if (!question || question.length < 2) {
      return NextResponse.json({ error: "Введите вопрос" }, { status: 400 });
    }

    // 1. Check Neon DB knowledge base first (Admin Q&A takes priority)
    const dbMatch = await findBestQaMatch(question);
    if (dbMatch) {
      await incrementQaHit(dbMatch.id);
      return NextResponse.json({
        answer: dbMatch.answer,
        source: "database",
        qaId: dbMatch.id,
        savedToDb: false,
      });
    }

    // 2. Otherwise query Gemini 3.1 Flash Lite (or Groq fallback) and record Q&A in Neon DB
    const { content, services } = await getSiteData();
    const aiResult = await generateAssistantReply(question, content, services);
    const saved = await createQaEntry({
      question,
      answer: aiResult.answer,
      source: aiResult.provider,
    });

    return NextResponse.json({
      answer: aiResult.answer,
      source: aiResult.provider,
      qaId: saved.id,
      savedToDb: true,
    });
  } catch (err) {
    console.error("AI assistant route error:", err);
    return NextResponse.json(
      {
        error: "Не удалось получить ответ AI-ассистента. Проверьте ключ GEMINI_API_KEY или повторите запрос.",
      },
      { status: 500 }
    );
  }
}
