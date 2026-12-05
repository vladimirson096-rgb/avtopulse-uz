"use client";

import Image from "next/image";
import { CheckCircle2, Gauge, Layers, ShieldCheck } from "lucide-react";
import type { SiteContentMap } from "@/types";

interface WorkshopShowcaseProps {
  content: SiteContentMap;
}

export function WorkshopShowcase({ content }: WorkshopShowcaseProps) {
  const pillars = [
    {
      icon: Gauge,
      title: "Стендовая точность",
      metric: "6 постов",
      detail: "Двухстоечные подъёмники, 3D-развал, осциллограф и дымогенератор для поиска подсоса воздуха.",
    },
    {
      icon: ShieldCheck,
      title: "Документированная гарантия",
      metric: "12 месяцев",
      detail: content.warranty_label + ". Старые снятые запчасти возвращаются владельцу в упаковке.",
    },
    {
      icon: Layers,
      title: "Фотоотчёт в Telegram",
      metric: "Онлайн статус",
      detail: "Мастер присылает фото узлов до и после замены прямо в наш Telegram-бот и Mini App.",
    },
  ];

  return (
    <section id="workshop" className="border-b border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F2F4F7] sm:text-[36px]">
              Прозрачный техцентр в Юнусабаде
            </h2>
            <p className="mt-4 text-[15px] leading-[1.65] text-[#A1A8B5]">
              Приёмка проходит в присутствии владельца: диагностируем подвеску и электронику на стенде, затем утверждаем точную смету в сумах без скрытых наценок.
            </p>

            <div className="mt-8 space-y-4">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="hairline-card rounded-xl p-4">
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-[#E85D04]">
                        <Icon className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[15px] font-medium text-[#F2F4F7]">{item.title}</h3>
                          <span className="font-mono-num text-[12px] text-[#A1A8B5]">{item.metric}</span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-[1.55] text-[#A1A8B5]">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right visual collage: 2 stacked/asymmetric workshop photographs with glass telemetry overlay */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="hairline-card relative aspect-[4/3] overflow-hidden rounded-2xl sm:col-span-2 sm:aspect-[16/9]">
              <Image
                src="/images/service-engine.jpg"
                alt="Диагностика турбированного двигателя в AvtoPulse"
                fill
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(180deg, rgba(11,13,17,0.05) 45%, rgba(11,13,17,0.88) 100%)",
                }}
              />
              <div className="glass-panel absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 text-[13px] text-[#F2F4F7]">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" strokeWidth={1.5} />
                  <span>Оригинальные масла и OEM-расходники на собственном складе</span>
                </div>
                <span className="font-mono-num text-[12px] text-[#A1A8B5]">Ташкент, Юнусабад</span>
              </div>
            </div>

            <div className="hairline-card relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/service-brakes.jpg"
                alt="Тормозная система и суппорт после обслуживания"
                fill
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(180deg, transparent 50%, rgba(11,13,17,0.85) 100%)",
                }}
              />
              <p className="absolute bottom-3.5 left-4 right-4 text-[13px] font-medium text-[#F2F4F7]">
                Проточка дисков и ревизия суппортов
              </p>
            </div>

            <div className="hairline-card relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src="/images/service-suspension.jpg"
                alt="Лазерный 3D развал-схождение в боксе"
                fill
                className="object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: "linear-gradient(180deg, transparent 50%, rgba(11,13,17,0.85) 100%)",
                }}
              />
              <p className="absolute bottom-3.5 left-4 right-4 text-[13px] font-medium text-[#F2F4F7]">
                3D развал-схождение под нагрузкой
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
