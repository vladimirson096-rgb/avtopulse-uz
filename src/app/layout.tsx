import type { Metadata } from "next";
import { Golos_Text, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-golos",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "AvtoPulse Servis — Автосервис полного цикла в Ташкенте",
  description:
    "Компьютерная диагностика, регламентное ТО, ремонт двигателя и ходовой в Ташкенте. Честный прайс в узбекских сумах, AI-мастер приёмки и онлайн-запись.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${golos.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#0B0D11] text-[#F2F4F7] antialiased selection:bg-[#E85D04] selection:text-white">
        {children}
      </body>
    </html>
  );
}
