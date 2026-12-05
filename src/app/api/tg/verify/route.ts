import { NextResponse } from "next/server";
import { verifyTelegramInitData } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const initData = typeof body?.initData === "string" ? body.initData : "";
    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";

    if (!botToken) {
      return NextResponse.json({ valid: false, reason: "TELEGRAM_BOT_TOKEN_NOT_CONFIGURED" });
    }

    const result = verifyTelegramInitData(initData, botToken);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
