"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { Bot, Calendar, CheckCircle2, Send, Wrench } from "lucide-react";
import { MotionProvider } from "@/components/MotionProvider";
import { formatUzPhoneInput, formatUzs, isValidUzPhone } from "@/lib/format";
import type { ServiceItem, SiteContentMap } from "@/types";

interface TelegramWebAppUser {
  id?: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

interface TelegramWindow extends Window {
  Telegram?: {
    WebApp?: {
      ready: () => void;
      expand: () => void;
      initData?: string;
      initDataUnsafe?: {
        user?: TelegramWebAppUser;
      };
    };
  };
}

interface TelegramMiniAppViewProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

type MiniTab = "catalog" | "booking" | "ai";

export function TelegramMiniAppView({ content, services }: TelegramMiniAppViewProps) {
  const [tab, setTab] = useState<MiniTab>("catalog");
  const [tgUser, setTgUser] = useState<TelegramWebAppUser | null>(null);
  const [verifiedMode, setVerifiedMode] = useState(false);

  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [serviceTitle, setServiceTitle] = useState(services[0]?.title || "");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingError, setBookingError] = useState("");

  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiSource, setAiSource] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const initTelegram = useCallback(() => {
    const win = window as TelegramWindow;
    const wa = win.Telegram?.WebApp;
    if (!wa) return;
    wa.ready();
    wa.expand();

    const user = wa.initDataUnsafe?.user;
    if (user) {
      setTgUser(user);
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
      if (fullName) {
        setClientName((prev) => prev || fullName);
      }
    }

    if (wa.initData) {
      fetch("/api/tg/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: wa.initData }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.valid) setVerifiedMode(true);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      initTelegram();
    }, 0);
    return () => clearTimeout(timer);
  }, [initTelegram]);

  async function handleBookSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBookingError("");
    setBookingDone(false);

    if (!clientName.trim()) {
      setBookingError("Укажите ваше имя");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setBookingError("Формат номера: +998 XX XXX XX XX");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          phone: phone.trim(),
          carModel: carModel.trim(),
          serviceTitle,
          message: message.trim() || `Запись через Telegram Mini App: ${serviceTitle}`,
          source: "telegram_mini_app",
          telegramUserId: tgUser?.id ? String(tgUser.id) : "",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setBookingError(d?.error || "Ошибка отправки");
        return;
      }
      setBookingDone(true);
      setMessage("");
    } catch {
      setBookingError("Сеть недоступна");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    if (!aiQuestion.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: aiQuestion.trim() }),
      });
      const data = await res.json();
      setAiAnswer(data.answer || data.error || "Нет ответа");
      setAiSource(
        data.source === "database"
          ? "База знаний сервиса"
          : data.source
            ? `Gemini 3.1 Flash Lite${data.savedToDb ? ", сохранено в БД" : ""}`
            : ""
      );
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <MotionProvider>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={initTelegram}
      />
      <div className="mx-auto flex min-h-screen max-w-md flex-col bg-[#0B0D11] pb-24 text-[#F2F4F7]">
        {/* Header */}
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0B0D11]/90 px-4 py-3.5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E85D04] text-white">
                <Wrench className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-[14px] font-semibold leading-tight">{content.brand_name}</p>
                <p className="text-[11px] text-[#A1A8B5]">
                  {tgUser?.first_name
                    ? `Клиент: ${tgUser.first_name}${verifiedMode ? " (verified)" : ""}`
                    : "Telegram Mini App"}
                </p>
              </div>
            </div>
            <Link href="/" className="text-[12px] text-[#A1A8B5] underline">
              Полная версия
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4">
          {tab === "catalog" && (
            <div className="space-y-3">
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-[13px] font-medium text-[#F2F4F7]">{content.address}</p>
                <p className="mt-1 font-mono-num text-[13px] text-[#E85D04]">{content.phone}</p>
              </div>

              {services.map((srv) => (
                <div key={srv.id} className="hairline-card flex gap-3 overflow-hidden rounded-2xl p-3">
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#12161F]">
                    <Image src={srv.imageUrl} alt={srv.title} fill className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate text-[14px] font-medium text-[#F2F4F7]">{srv.title}</p>
                      <p className="mt-0.5 text-[12px] text-[#6E7787]">{srv.category}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[13px] font-medium whitespace-nowrap text-[#F2F4F7]">
                        от {formatUzs(srv.priceUzs)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setServiceTitle(srv.title);
                          setTab("booking");
                        }}
                        className="shrink-0 rounded-lg bg-[#E85D04] px-2.5 py-1 text-[12px] font-medium text-white"
                      >
                        Записаться
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "booking" && (
            <form onSubmit={handleBookSubmit} className="glass-panel space-y-3.5 rounded-2xl p-4">
              <h1 className="text-[18px] font-medium">Запись через Telegram</h1>
              <div>
                <label className="mb-1 block text-[12px] text-[#A1A8B5]">Имя</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Тимур"
                  className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] text-[#A1A8B5]">Телефон (+998)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                  className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] px-3 font-mono-num text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] text-[#A1A8B5]">Автомобиль</label>
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="Chevrolet Cobalt / BYD Song Plus"
                  className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] text-[#A1A8B5]">Услуга</label>
                <select
                  value={serviceTitle}
                  onChange={(e) => setServiceTitle(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] px-3 text-[14px]"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title} — {formatUzs(s.priceUzs)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] text-[#A1A8B5]">Комментарий</label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Удобное время визита"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] p-3 text-[14px]"
                />
              </div>
              {bookingError && <p className="text-[13px] text-[#FCA5A5]">{bookingError}</p>}
              {bookingDone && (
                <div className="flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-[13px] text-[#A7F3D0]">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  <span>Заявка отправлена в сервис и Telegram-бот</span>
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E85D04] text-[14px] font-medium text-white"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Отправка..." : "Отправить заявку"}</span>
              </button>
            </form>
          )}

          {tab === "ai" && (
            <div className="glass-panel space-y-4 rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-[#E85D04]" />
                <h1 className="text-[17px] font-medium">AI-мастер AvtoPulse</h1>
              </div>
              <form onSubmit={handleAskAi} className="space-y-3">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Задайте вопрос по ремонту или ценам в сумах"
                  className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11] px-3 text-[14px]"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="h-10 w-full rounded-xl bg-[#E85D04] text-[14px] font-medium text-white"
                >
                  {aiLoading ? "Думаю..." : "Спросить мастера"}
                </button>
              </form>
              {aiAnswer && (
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5 text-[14px] leading-[1.55]">
                  <p>{aiAnswer}</p>
                  {aiSource && <p className="mt-2 text-[11px] text-[#6E7787]">{aiSource}</p>}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Bottom Telegram Tab Bar */}
        <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 border-t border-white/[0.08] bg-[#0B0D11]/95 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setTab("catalog")}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
              tab === "catalog" ? "text-[#E85D04]" : "text-[#A1A8B5]"
            }`}
          >
            <Wrench className="h-4 w-4" strokeWidth={1.5} />
            <span>Прайс (UZS)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("booking")}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
              tab === "booking" ? "text-[#E85D04]" : "text-[#A1A8B5]"
            }`}
          >
            <Calendar className="h-4 w-4" strokeWidth={1.5} />
            <span>Запись</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("ai")}
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] ${
              tab === "ai" ? "text-[#E85D04]" : "text-[#A1A8B5]"
            }`}
          >
            <Bot className="h-4 w-4" strokeWidth={1.5} />
            <span>AI-мастер</span>
          </button>
        </nav>
      </div>
    </MotionProvider>
  );
}
