"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Database, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "database" | "gemini" | "groq" | "fallback";
  savedToDb?: boolean;
}

const QUICK_PROMPTS = [
  "Сколько стоит замена масла и фильтров?",
  "Где вы находитесь и какой график работы?",
  "Сколько стоит компьютерная диагностика Chevrolet Malibu?",
];

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Мастер приёмки AvtoPulse на связи. Подскажу цены в сумах, проверю регламент работ и запишу на подъёмник.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    nextIdRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${nextIdRef.current}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = await res.json();
      nextIdRef.current += 1;
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${nextIdRef.current}`,
            role: "assistant",
            text: data?.error || "Не удалось получить ответ от ассистента.",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${nextIdRef.current}`,
          role: "assistant",
          text: data.answer,
          source: data.source,
          savedToDb: Boolean(data.savedToDb),
        },
      ]);
    } catch {
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${nextIdRef.current}`,
          role: "assistant",
          text: "Ошибка соединения с сервером ассистента. Попробуйте чуть позже.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            data-testid="ai-assistant-panel"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-strong mb-3 flex h-[480px] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E85D04] text-white">
                  <Bot className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[14px] font-medium text-[#F2F4F7]">AI-мастер AvtoPulse</p>
                  <p className="text-[12px] text-[#10B981]">База знаний + Gemini 3.1</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть чат ассистента"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A8B5] transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.5] ${
                      msg.role === "user"
                        ? "bg-[#E85D04] text-white"
                        : "border border-white/[0.08] bg-white/[0.05] text-[#F2F4F7]"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.role === "assistant" && msg.source && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#6E7787]">
                      {msg.source === "database" ? (
                        <>
                          <Database className="h-3 w-3 text-[#10B981]" strokeWidth={1.5} />
                          <span>Ответ из базы админ-панели</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3 text-[#E85D04]" strokeWidth={1.5} />
                          <span>
                            {msg.source === "groq" ? "Groq AI" : "Gemini 3.1 Flash Lite"}
                            {msg.savedToDb ? ", записано в БД" : ""}
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.05] px-3.5 py-2.5 text-[13px] text-[#A1A8B5]">
                    Проверяю базу и готовлю ответ...
                  </div>
                </div>
              )}

              {messages.length <= 2 && (
                <div className="pt-2">
                  <p className="mb-2 text-[11px] text-[#6E7787]">Частые вопросы:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendQuestion(q)}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-left text-[12px] text-[#A1A8B5] transition-colors hover:border-white/20 hover:text-[#F2F4F7]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-white/[0.08] bg-[#0B0D11]/60 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Спросите про ремонт или цену..."
                className="h-10 flex-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-[13px] text-[#F2F4F7] placeholder:text-[#6E7787] focus:border-[#E85D04] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Отправить вопрос"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E85D04] text-white transition-colors hover:bg-[#CF5203] disabled:opacity-50"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed trigger pill */}
      <button
        type="button"
        data-testid="ai-assistant-toggle"
        onClick={() => setOpen((prev) => !prev)}
        className="glass-panel-strong group flex h-13 items-center gap-2.5 rounded-2xl px-4 text-[14px] font-medium text-[#F2F4F7] transition-colors duration-150 hover:border-[#E85D04]/60"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E85D04] text-white">
          <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <span>{open ? "Свернуть AI-мастера" : "AI-мастер автосервиса"}</span>
      </button>
    </div>
  );
}
