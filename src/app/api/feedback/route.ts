import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { isValidUzPhone } from "@/lib/format";
import { sendTelegramBookingNotification } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ error: "DATABASE_URL не настроен" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const clientName = typeof body?.clientName === "string" ? body.clientName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const carModel = typeof body?.carModel === "string" ? body.carModel.trim() : "";
    const serviceTitle = typeof body?.serviceTitle === "string" ? body.serviceTitle.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const source = body?.source === "telegram_mini_app" ? "telegram_mini_app" : "website";
    const telegramUserId = typeof body?.telegramUserId === "string" ? body.telegramUserId.trim() : "";

    if (!clientName) {
      return NextResponse.json({ error: "Укажите ваше имя" }, { status: 400 });
    }
    if (!isValidUzPhone(phone)) {
      return NextResponse.json(
        { error: "Введите корректный номер Узбекистана: +998 XX XXX XX XX" },
        { status: 400 }
      );
    }
    if (!message) {
      return NextResponse.json({ error: "Введите текст сообщения" }, { status: 400 });
    }

    const rows = await sql`
      INSERT INTO feedback_messages (client_name, phone, car_model, service_title, message, status, source, telegram_user_id)
      VALUES (${clientName}, ${phone}, ${carModel}, ${serviceTitle}, ${message}, 'new', ${source}, ${telegramUserId})
      RETURNING id
    `;

    const id = Number(rows[0].id);

    const telegramSent = await sendTelegramBookingNotification({
      id,
      clientName,
      phone,
      carModel,
      serviceTitle,
      message,
      source,
      telegramUserId,
    });

    if (telegramSent) {
      await sql`UPDATE feedback_messages SET telegram_sent = TRUE WHERE id = ${id}`;
    }

    return NextResponse.json({ ok: true, id, telegramSent }, { status: 201 });
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return NextResponse.json({ error: "Ошибка сохранения заявки" }, { status: 500 });
  }
}
