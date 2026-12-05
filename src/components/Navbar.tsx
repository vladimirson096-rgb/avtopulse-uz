"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone, ShieldCheck, Smartphone, Wrench, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface NavbarProps {
  brandName: string;
  phone: string;
}

export function Navbar({ brandName, phone }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "#services", label: "Услуги и цены" },
    { href: "#workshop", label: "Техцентр" },
    { href: "#booking", label: "Запись" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0D11]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-[#F2F4F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D04] rounded-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E85D04] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <Wrench className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="text-[16px] font-semibold tracking-tight">{brandName}</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Основная навигация">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[14px] text-[#A1A8B5] transition-colors duration-150 hover:text-[#F2F4F7]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/tg"
            className="inline-flex items-center gap-1.5 text-[14px] text-[#A1A8B5] transition-colors duration-150 hover:text-[#F2F4F7]"
          >
            <Smartphone className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
            <span>Mini App</span>
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[14px] text-[#A1A8B5] transition-colors duration-150 hover:text-[#F2F4F7]"
          >
            <ShieldCheck className="h-4 w-4 text-[#A1A8B5]" strokeWidth={1.5} />
            <span>Админка</span>
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="glass-pill inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-mono-num text-[#F2F4F7] transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08]"
          >
            <Phone className="h-3.5 w-3.5 text-[#E85D04]" strokeWidth={1.5} />
            <span>{phone}</span>
          </a>
          <a
            href="#booking"
            className="inline-flex h-9 items-center rounded-lg bg-[#E85D04] px-4 text-[14px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors duration-150 hover:bg-[#CF5203]"
          >
            Записаться
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Открыть меню"
          className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F2F4F7] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-white/[0.08] bg-[#0B0D11]/95 px-4 py-4 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-[15px] text-[#F2F4F7] hover:bg-white/[0.05]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/tg"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[15px] text-[#A1A8B5] hover:bg-white/[0.05] hover:text-[#F2F4F7]"
              >
                <Smartphone className="h-4 w-4" strokeWidth={1.5} />
                <span>Telegram Mini App</span>
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[15px] text-[#A1A8B5] hover:bg-white/[0.05] hover:text-[#F2F4F7]"
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                <span>Админ-панель</span>
              </Link>
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#E85D04] px-4 py-2.5 text-[14px] font-medium font-mono-num text-white"
              >
                <Phone className="h-4 w-4" strokeWidth={1.5} />
                <span>{phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
