import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createAdminToken } from "@/lib/admin-auth";
import { getSiteData, listFeedbackMessages, listQaKnowledge } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";
    const expected = process.env.ADMIN_PASSWORD || "avtopulse-admin-2026";

    if (password !== expected) {
      return NextResponse.json({ error: "Неверный пароль администратора" }, { status: 401 });
    }

    const [{ content, services }, qa, messages] = await Promise.all([
      getSiteData(),
      listQaKnowledge(),
      listFeedbackMessages(),
    ]);

    const res = NextResponse.json({ ok: true, content, services, qa, messages });
    res.cookies.set(ADMIN_COOKIE_NAME, createAdminToken(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Ошибка авторизации" }, { status: 400 });
  }
}
