import { neon } from "@neondatabase/serverless";
import { DEFAULT_MESSAGES, DEFAULT_QA, DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/data/default-site";
import { normalizeQuestion } from "@/lib/format";
import type { FeedbackMessageItem, QaKnowledgeItem, ServiceItem, SiteContentMap } from "@/types";

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

const STOP_WORDS = new Set([
  "а", "в", "во", "вы", "да", "для", "до", "если", "есть", "же", "за", "и", "из", "или",
  "к", "как", "какой", "какая", "какие", "ли", "ли", "можно", "мы", "на", "не", "но", "о",
  "от", "по", "под", "при", "про", "с", "со", "так", "у", "уже", "что", "это", "вас", "ваш",
  "сколько", "стоит", "цена", "подскажите", "скажите", "пожалуйста",
]);

function extractTokens(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export async function getSiteData(): Promise<{ content: SiteContentMap; services: ServiceItem[] }> {
  const sql = getSql();
  if (!sql) {
    return { content: DEFAULT_SITE_CONTENT, services: DEFAULT_SERVICES };
  }

  try {
    const [contentRows, serviceRows] = await Promise.all([
      sql`SELECT key, value FROM site_content`,
      sql`
        SELECT id, slug, title, category, description, price_uzs, duration_min, image_url, is_featured, sort_order
        FROM services
        ORDER BY sort_order ASC, id ASC
      `,
    ]);

    const content: SiteContentMap = { ...DEFAULT_SITE_CONTENT };
    for (const row of contentRows) {
      const key = row.key as keyof SiteContentMap;
      if (key in content && typeof row.value === "string") {
        content[key] = row.value;
      }
    }

    const services: ServiceItem[] =
      serviceRows.length > 0
        ? serviceRows.map((r) => ({
            id: Number(r.id),
            slug: String(r.slug),
            title: String(r.title),
            category: r.category as ServiceItem["category"],
            description: String(r.description),
            priceUzs: Number(r.price_uzs),
            durationMin: Number(r.duration_min),
            imageUrl: String(r.image_url),
            isFeatured: Boolean(r.is_featured),
            sortOrder: Number(r.sort_order),
          }))
        : DEFAULT_SERVICES;

    return { content, services };
  } catch (err) {
    console.error("Failed to load site data from Neon:", err);
    return { content: DEFAULT_SITE_CONTENT, services: DEFAULT_SERVICES };
  }
}

export async function listQaKnowledge(): Promise<QaKnowledgeItem[]> {
  const sql = getSql();
  if (!sql) return DEFAULT_QA;

  const rows = await sql`
    SELECT id, question, normalized_question, keywords, answer, source, hits, created_at, updated_at
    FROM qa_knowledge
    ORDER BY updated_at DESC, id DESC
  `;
  return rows.map((r) => ({
    id: Number(r.id),
    question: String(r.question),
    normalizedQuestion: String(r.normalized_question),
    keywords: String(r.keywords ?? ""),
    answer: String(r.answer),
    source: (r.source as QaKnowledgeItem["source"]) || "admin",
    hits: Number(r.hits ?? 0),
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  }));
}

export async function findBestQaMatch(userQuestion: string): Promise<QaKnowledgeItem | null> {
  const norm = normalizeQuestion(userQuestion);
  if (!norm) return null;

  const items = await listQaKnowledge();

  // 1. Exact normalized match
  const exact = items.find((item) => item.normalizedQuestion === norm);
  if (exact) return exact;

  // 2. Token + keyword scoring
  const qTokens = extractTokens(userQuestion);
  if (qTokens.length === 0) return null;

  let best: { item: QaKnowledgeItem; score: number } | null = null;

  for (const item of items) {
    const itemTokens = new Set([
      ...extractTokens(item.question),
      ...item.keywords
        .split(",")
        .flatMap((kw) => extractTokens(kw)),
    ]);

    if (itemTokens.size === 0) continue;

    let overlap = 0;
    for (const tok of qTokens) {
      for (const candidate of itemTokens) {
        if (tok === candidate || (tok.length >= 4 && candidate.startsWith(tok.slice(0, 4)))) {
          overlap += 1;
          break;
        }
      }
    }

    const recall = overlap / qTokens.length;
    const precision = overlap / Math.max(1, extractTokens(item.question).length);
    const score = recall * 0.65 + precision * 0.35;

    // Require strong match so genuinely new questions reach Gemini
    if (overlap >= 2 && score >= 0.58) {
      if (!best || score > best.score) {
        best = { item, score };
      }
    }
  }

  return best?.item ?? null;
}

export async function incrementQaHit(id: number): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  await sql`UPDATE qa_knowledge SET hits = hits + 1 WHERE id = ${id}`;
}

export async function createQaEntry(params: {
  question: string;
  keywords?: string;
  answer: string;
  source: "admin" | "gemini" | "groq";
}): Promise<QaKnowledgeItem> {
  const sql = getSql();
  const normalized = normalizeQuestion(params.question);
  const kw = params.keywords?.trim() || extractTokens(params.question).slice(0, 6).join(", ");

  if (!sql) {
    throw new Error("DATABASE_URL is not configured");
  }

  const rows = await sql`
    INSERT INTO qa_knowledge (question, normalized_question, keywords, answer, source, hits)
    VALUES (${params.question.trim()}, ${normalized}, ${kw}, ${params.answer.trim()}, ${params.source}, 1)
    RETURNING id, question, normalized_question, keywords, answer, source, hits, created_at, updated_at
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    question: String(r.question),
    normalizedQuestion: String(r.normalized_question),
    keywords: String(r.keywords ?? ""),
    answer: String(r.answer),
    source: r.source as QaKnowledgeItem["source"],
    hits: Number(r.hits ?? 0),
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function listFeedbackMessages(): Promise<FeedbackMessageItem[]> {
  const sql = getSql();
  if (!sql) return DEFAULT_MESSAGES;

  const rows = await sql`
    SELECT id, client_name, phone, car_model, service_title, message, status, admin_note, source, telegram_user_id, telegram_sent, created_at, updated_at
    FROM feedback_messages
    ORDER BY created_at DESC, id DESC
  `;
  return rows.map((r) => ({
    id: Number(r.id),
    clientName: String(r.client_name),
    phone: String(r.phone),
    carModel: String(r.car_model ?? ""),
    serviceTitle: String(r.service_title ?? ""),
    message: String(r.message),
    status: (r.status as FeedbackMessageItem["status"]) || "new",
    adminNote: String(r.admin_note ?? ""),
    source: (r.source as FeedbackMessageItem["source"]) || "website",
    telegramUserId: String(r.telegram_user_id ?? ""),
    telegramSent: Boolean(r.telegram_sent),
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  }));
}
