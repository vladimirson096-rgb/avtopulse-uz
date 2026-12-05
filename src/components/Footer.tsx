import Link from "next/link";
import { Clock, MapPin, Phone, ShieldCheck, Smartphone, Wrench } from "lucide-react";
import type { SiteContentMap } from "@/types";

export function Footer({ content }: { content: SiteContentMap }) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#090B0F] py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5 text-[#F2F4F7]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E85D04] text-white">
              <Wrench className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span className="text-[16px] font-semibold">{content.brand_name}</span>
          </div>
          <p className="mt-3 max-w-xs text-[13px] leading-[1.6] text-[#6E7787]">
            {content.warranty_label}. Все расчёты в узбекских сумах (UZS) наличными, по карте Uzcard / Humo или переводом.
          </p>
        </div>

        <div className="space-y-2.5 text-[13px] text-[#A1A8B5]">
          <p className="font-medium text-[#F2F4F7]">Контакты техцентра</p>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#E85D04]" strokeWidth={1.5} />
            <a href={`tel:${content.phone.replace(/\s+/g, "")}`} className="font-mono-num hover:text-white">
              {content.phone}
            </a>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
            <span>{content.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
            <span>{content.work_hours}</span>
          </div>
        </div>

        <div className="space-y-2.5 text-[13px] text-[#A1A8B5]">
          <p className="font-medium text-[#F2F4F7]">Платформа и сервисы</p>
          <div className="flex flex-col gap-2">
            <Link href="/tg" className="inline-flex items-center gap-2 hover:text-white">
              <Smartphone className="h-4 w-4 text-[#E85D04]" strokeWidth={1.5} />
              <span>Открыть Telegram Mini App</span>
            </Link>
            <Link href="/admin" className="inline-flex items-center gap-2 hover:text-white">
              <ShieldCheck className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
              <span>Панель администратора</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
