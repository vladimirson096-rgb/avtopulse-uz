import { GoogleGenAI } from "@google/genai";
import { formatUzs } from "@/lib/format";
import type { ServiceItem, SiteContentMap } from "@/types";

export const GEMINI_MODEL = "gemini-3.1-flash-lite";
export const GROQ_MODEL = "llama-3.1-8b-instant";

function buildSystemInstruction(content: SiteContentMap, services: ServiceItem[]): string {
  const priceLines = services
    .map((s) => `- ${s.title} (${s.category}): от ${formatUzs(s.priceUzs)}, ~${s.durationMin} мин`)
    .join("\n");

  return [
    `Ты — опытный мастер-приёмщик автосервиса "${content.brand_name}" в Ташкенте (Узбекистан).`,
    `Адрес: ${content.address}. График: ${content.work_hours}. Телефон: ${content.phone}.`,
    `Гарантия: ${content.warranty_label}.`,
    `Актуальный прайс в узбекских сумах (UZS):`,
    priceLines,
    ``,
    `Правила ответа:`,
    `1. Отвечай кратко, по делу, на русском языке (2–4 предложения).`,
    `2. Все цены указывай строго в узбекских сумах (например: от 420 000 сум).`,
    `3. Не выдумывай несуществующие акции. Если точная цена зависит от модели или запчастей, назови ориентир за работу в сумах и предложи оставить номер +998 для записи.`,
    `4. Без рекламных штампов, эмодзи и восклицательных знаков.`,
  ].join("\n");
}

export async function generateAssistantReply(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[]
): Promise<{ answer: string; provider: "gemini" | "groq" }> {
  const systemInstruction = buildSystemInstruction(content, services);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: question,
        config: {
          systemInstruction,
          temperature: 0.35,
          maxOutputTokens: 320,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return { answer: text, provider: "gemini" };
      }
    } catch (err) {
      console.error("Gemini 3.1 Flash Lite call failed, checking Groq fallback:", err);
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.35,
        max_tokens: 320,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: question },
        ],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) {
        return { answer: text, provider: "groq" };
      }
    }
  }

  throw new Error("NO_AI_PROVIDER_AVAILABLE");
}
