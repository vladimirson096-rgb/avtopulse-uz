import { NextResponse } from "next/server";
import { GEMINI_MODEL } from "@/lib/ai";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const sql = getSql();
  let dbConnected = false;

  if (sql) {
    try {
      await sql`SELECT 1`;
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    ok: true,
    service: "avtopulse-uz",
    dbConnected,
    geminiModel: GEMINI_MODEL,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
    timestamp: new Date().toISOString(),
  });
}
