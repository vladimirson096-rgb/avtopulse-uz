import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSql, listFeedbackMessages } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await listFeedbackMessages();
  return NextResponse.json({ items });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const id = Number(body?.id);
    const status = typeof body?.status === "string" ? body.status : "new";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const adminNote = typeof body?.adminNote === "string" ? body.adminNote.trim() : "";

    if (!id || !["new", "in_progress", "done"].includes(status)) {
      return NextResponse.json({ error: "Неверные данные" }, { status: 400 });
    }

    const rows = await sql`
      UPDATE feedback_messages
      SET status = ${status},
          message = ${message},
          admin_note = ${adminNote},
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, client_name, phone, car_model, service_title, message, status, admin_note, source, telegram_user_id, telegram_sent, created_at, updated_at
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
    }

    const r = rows[0];
    return NextResponse.json({
      ok: true,
      item: {
        id: Number(r.id),
        clientName: String(r.client_name),
        phone: String(r.phone),
        carModel: String(r.car_model ?? ""),
        serviceTitle: String(r.service_title ?? ""),
        message: String(r.message),
        status: r.status,
        adminNote: String(r.admin_note ?? ""),
        source: r.source,
        telegramUserId: String(r.telegram_user_id ?? ""),
        telegramSent: Boolean(r.telegram_sent),
        createdAt: new Date(String(r.created_at)).toISOString(),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/messages error:", err);
    return NextResponse.json({ error: "Ошибка обновления сообщения" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Укажите ID сообщения" }, { status: 400 });
  }

  await sql`DELETE FROM feedback_messages WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
