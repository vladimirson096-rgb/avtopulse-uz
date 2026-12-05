"use client";

import { useState } from "react";
import { CheckCircle2, Send, Wrench } from "lucide-react";
import { motion } from "motion/react";
import { formatUzPhoneInput, formatUzs, isValidUzPhone } from "@/lib/format";
import type { ServiceItem } from "@/types";

interface FeedbackFormProps {
  services: ServiceItem[];
  selectedServiceTitle: string;
  onSelectServiceTitle: (title: string) => void;
}

export function FeedbackForm({
  services,
  selectedServiceTitle,
  onSelectServiceTitle,
}: FeedbackFormProps) {
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState<{ id?: number; telegramSent?: boolean } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessInfo(null);

    if (!clientName.trim()) {
      setError("Укажите ваше имя");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Введите номер в формате +998 XX XXX XX XX");
      return;
    }
    if (!message.trim() && !selectedServiceTitle) {
      setError("Выберите услугу или опишите задачу");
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
          serviceTitle: selectedServiceTitle || "Консультация мастера",
          message: message.trim() || `Запись на услугу: ${selectedServiceTitle}`,
          source: "website",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Не удалось отправить заявку");
        return;
      }

      setSuccessInfo({ id: data.id, telegramSent: data.telegramSent });
      setMessage("");
    } catch {
      setError("Сервер временно недоступен. Попробуйте ещё раз");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="booking" className="precision-grid-bg py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel-strong grid grid-cols-1 gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F2F4F7] sm:text-[34px]">
              Запись на сервис и обратная связь
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#A1A8B5]">
              Заявка сразу попадает в панель мастера и отправляется в наш Telegram-бот. Перезвоним на номер Узбекистана в течение 10 минут и закрепим подъёмник.
            </p>

            <div className="mt-8 space-y-3 border-t border-white/[0.08] pt-6 text-[13px] text-[#A1A8B5]">
              <div className="flex items-center justify-between">
                <span>Валюта расчёта</span>
                <span className="font-mono-num text-[#F2F4F7]">Узбекский сум (UZS)</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Формат связи</span>
                <span className="font-mono-num text-[#F2F4F7]">+998 XX XXX XX XX</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Уведомление</span>
                <span className="text-[#10B981]">Админка + Telegram Bot</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7" data-testid="feedback-form">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="client-name" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                  Ваше имя
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Тимур Каримов"
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 text-[14px] text-[#F2F4F7] placeholder:text-[#6E7787] focus:border-[#E85D04] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="client-phone" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                  Телефон (Узбекистан)
                </label>
                <input
                  id="client-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                  placeholder="+998 90 123 45 67"
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 font-mono-num text-[14px] text-[#F2F4F7] placeholder:text-[#6E7787] focus:border-[#E85D04] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="car-model" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                  Автомобиль и год
                </label>
                <input
                  id="car-model"
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="Chevrolet Tracker / Kia K5"
                  className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 text-[14px] text-[#F2F4F7] placeholder:text-[#6E7787] focus:border-[#E85D04] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="service-select" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                  Услуга
                </label>
                <div className="relative">
                  <select
                    id="service-select"
                    value={selectedServiceTitle}
                    onChange={(e) => onSelectServiceTitle(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-white/[0.1] bg-[#0B0D11]/90 px-3.5 pr-9 text-[14px] text-[#F2F4F7] focus:border-[#E85D04] focus:outline-none"
                  >
                    <option value="">Консультация или осмотр</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title} — {formatUzs(s.priceUzs)}
                      </option>
                    ))}
                  </select>
                  <Wrench
                    className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-[#6E7787]"
                    strokeWidth={1.5}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="client-message" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                Комментарий или симптомы неисправности
              </label>
              <textarea
                id="client-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Опишите пробег, удобное время визита или вопрос по ремонту"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 p-3.5 text-[14px] text-[#F2F4F7] placeholder:text-[#6E7787] focus:border-[#E85D04] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2 text-[13px] text-[#FCA5A5]">
                {error}
              </p>
            )}

            {successInfo && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-[13px] text-[#A7F3D0]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" strokeWidth={1.5} />
                <div>
                  <p className="font-medium text-[#F2F4F7]">
                    Заявка №{successInfo.id ?? "—"} принята в систему
                  </p>
                  <p className="mt-0.5 text-[#A1A8B5]">
                    {successInfo.telegramSent
                      ? "Уведомление также доставлено в Telegram-бот сервиса."
                      : "Сообщение сохранено в админ-панели сервиса."}
                  </p>
                </div>
              </motion.div>
            )}

            <div className="flex items-center justify-end pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E85D04] px-6 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-150 hover:bg-[#CF5203] disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
                <span>{submitting ? "Отправка..." : "Отправить заявку"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
