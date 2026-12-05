import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createQaEntry, getSql, listQaKnowledge } from "@/lib/db";
import { normalizeQuestion } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await listQaKnowledge();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    const answer = typeof body?.answer === "string" ? body.answer.trim() : "";
    const keywords = typeof body?.keywords === "string" ? body.keywords.trim() : "";

    if (!question || !answer) {
      return NextResponse.json({ error: "Заполните вопрос и ответ" }, { status: 400 });
    }

    const item = await createQaEntry({
      question,
      keywords,
      answer,
      source: "admin",
    });
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/qa error:", err);
    return NextResponse.json({ error: "Ошибка создания записи" }, { status: 500 });
  }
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
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    const answer = typeof body?.answer === "string" ? body.answer.trim() : "";
    const keywords = typeof body?.keywords === "string" ? body.keywords.trim() : "";

    if (!id || !question || !answer) {
      return NextResponse.json({ error: "Неверные данные записи" }, { status: 400 });
    }

    const normalized = normalizeQuestion(question);
    const rows = await sql`
      UPDATE qa_knowledge
      SET question = ${question},
          normalized_question = ${normalized},
          keywords = ${keywords},
          answer = ${answer},
          source = 'admin',
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, question, normalized_question, keywords, answer, source, hits, created_at, updated_at
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }

    const r = rows[0];
    return NextResponse.json({
      ok: true,
      item: {
        id: Number(r.id),
        question: String(r.question),
        normalizedQuestion: String(r.normalized_question),
        keywords: String(r.keywords ?? ""),
        answer: String(r.answer),
        source: r.source,
        hits: Number(r.hits ?? 0),
        createdAt: new Date(String(r.created_at)).toISOString(),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/qa error:", err);
    return NextResponse.json({ error: "Ошибка обновления записи" }, { status: 500 });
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
    return NextResponse.json({ error: "Укажите ID записи" }, { status: 400 });
  }

  await sql`DELETE FROM qa_knowledge WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
