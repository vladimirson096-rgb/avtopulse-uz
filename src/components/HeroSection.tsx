"use client";

import Image from "next/image";
import { Calendar, Clock, MapPin, Shield } from "lucide-react";
import { motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import type { ServiceItem, SiteContentMap } from "@/types";

interface HeroSectionProps {
  content: SiteContentMap;
  featuredServices: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function HeroSection({ content, featuredServices, onSelectService }: HeroSectionProps) {
  const quickSample = featuredServices.slice(0, 3);

  return (
    <section className="relative min-h-[640px] overflow-hidden border-b border-white/[0.08] lg:min-h-[700px]">
      {/* Architectural bay photograph */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-bay.jpg"
          alt="Автосервис AvtoPulse в Ташкенте — автомобиль на подъёмнике в чистом боксе"
          fill
          priority
          className="object-cover object-[68%_center]"
        />
        {/* Left & bottom dark calm gradient for crisp legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(11,13,17,0.96) 0%, rgba(11,13,17,0.82) 44%, rgba(11,13,17,0.28) 100%), linear-gradient(180deg, rgba(11,13,17,0.35) 0%, rgba(11,13,17,0.15) 55%, #0B0D11 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-10 px-4 pb-16 pt-16 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:pb-20 lg:pt-24">
        {/* Left calm text column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <div className="glass-pill mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] text-[#F2F4F7]">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <span>{content.promo_text}</span>
          </div>

          <h1 className="text-[36px] font-medium leading-[1.08] tracking-[-0.025em] text-[#F2F4F7] sm:text-[48px] lg:text-[54px]">
            {content.hero_title}
          </h1>

          <p className="mt-5 max-w-lg text-[16px] leading-[1.6] text-[#A1A8B5] sm:text-[18px]">
            {content.hero_subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#booking"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#E85D04] px-6 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors duration-150 hover:bg-[#CF5203]"
            >
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
              <span>Записаться в бокс</span>
            </a>
            <a
              href="#services"
              className="glass-panel inline-flex h-12 items-center rounded-xl px-6 text-[15px] font-medium text-[#F2F4F7] transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.08]"
            >
              Прайс в сумах
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-[#A1A8B5]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#E85D04]" strokeWidth={1.5} />
              <span>{content.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
              <span>{content.work_hours}</span>
            </div>
          </div>
        </motion.div>

        {/* Right glassmorphic HUD telemetry card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel w-full max-w-md rounded-2xl p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
            <div>
              <p className="text-[13px] text-[#A1A8B5]">Популярные регламентные работы</p>
              <p className="mt-0.5 text-[16px] font-medium text-[#F2F4F7]">Фиксированный старт сметы</p>
            </div>
            <Shield className="h-5 w-5 text-[#E85D04]" strokeWidth={1.5} />
          </div>

          <div className="mt-3 divide-y divide-white/[0.06]">
            {quickSample.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => onSelectService(srv.title)}
                className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors duration-150 hover:bg-white/[0.03] rounded-lg px-2 -mx-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-[#F2F4F7]">{srv.title}</p>
                  <p className="mt-0.5 text-[12px] text-[#6E7787]">{srv.category}</p>
                </div>
                <span className="shrink-0 font-mono-num text-[14px] font-medium text-[#F2F4F7]">
                  от {formatUzs(srv.priceUzs)}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-[12px] text-[#A1A8B5]">
            <span>{content.warranty_label}</span>
            <span className="font-mono-num text-[#10B981]">6 боксов</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
