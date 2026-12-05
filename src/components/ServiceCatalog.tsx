"use client";

import { useState } from "react";
import Image from "next/image";
import { Clock, Wrench } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatDuration, formatUzs } from "@/lib/format";
import type { ServiceCategory, ServiceItem } from "@/types";

const CATEGORIES: ServiceCategory[] = [
  "Все",
  "ТО",
  "Диагностика",
  "Двигатель",
  "Тормоза",
  "Ходовая",
  "Климат",
];

interface ServiceCatalogProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function ServiceCatalog({ services, onSelectService }: ServiceCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("Все");

  const filtered =
    activeCategory === "Все"
      ? services
      : services.filter((item) => item.category === activeCategory);

  return (
    <section id="services" className="precision-grid-bg border-b border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-[#F2F4F7] sm:text-[36px]">
              Услуги и прайс в сумах
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#A1A8B5]">
              Стоимость работ фиксируется до подъёма автомобиля. Выберите услугу, чтобы сразу подставить её в заявку.
            </p>
          </div>

          {/* Glassmorphic category switcher */}
          <div
            role="tablist"
            aria-label="Фильтр услуг по категориям"
            className="glass-panel inline-flex flex-wrap gap-1.5 rounded-xl p-1.5"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    active ? "text-white" : "text-[#A1A8B5] hover:text-[#F2F4F7]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="serviceCategoryPill"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#E85D04] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((service) => (
              <motion.article
                key={service.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="hairline-card group flex flex-col overflow-hidden rounded-2xl transition-colors duration-150"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#12161F]">
                  <Image
                    src={service.imageUrl}
                    alt={service.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(11,13,17,0.05) 35%, rgba(19,23,32,0.92) 100%)",
                    }}
                  />
                  <div className="absolute left-4 top-4">
                    <span className="glass-panel rounded-md px-2.5 py-1 text-[12px] font-medium text-[#F2F4F7]">
                      {service.category}
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[12px] text-[#A1A8B5]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#E85D04]" strokeWidth={1.5} />
                      <span>{formatDuration(service.durationMin)}</span>
                    </span>
                    <span className="font-mono-num text-[16px] font-medium text-[#F2F4F7]">
                      от {formatUzs(service.priceUzs)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-[17px] font-medium leading-[1.35] text-[#F2F4F7]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.55] text-[#A1A8B5]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <span className="text-[12px] text-[#6E7787]">Гарантия 12 мес.</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3.5 py-2 text-[13px] font-medium text-[#F2F4F7] transition-colors duration-150 hover:bg-[#E85D04] hover:text-white"
                    >
                      <Wrench className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Выбрать услугу</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
