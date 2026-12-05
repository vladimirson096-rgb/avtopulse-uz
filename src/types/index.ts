export type ServiceCategory =
  | "Все"
  | "ТО"
  | "Двигатель"
  | "Тормоза"
  | "Ходовая"
  | "Диагностика"
  | "Климат";

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  category: Exclude<ServiceCategory, "Все">;
  description: string;
  priceUzs: number;
  durationMin: number;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface SiteContentMap {
  brand_name: string;
  hero_title: string;
  hero_subtitle: string;
  promo_text: string;
  phone: string;
  address: string;
  work_hours: string;
  warranty_label: string;
}

export interface QaKnowledgeItem {
  id: number;
  question: string;
  normalizedQuestion: string;
  keywords: string;
  answer: string;
  source: "admin" | "gemini" | "groq";
  hits: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackMessageItem {
  id: number;
  clientName: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  status: "new" | "in_progress" | "done";
  adminNote: string;
  source: "website" | "telegram_mini_app";
  telegramUserId: string;
  telegramSent: boolean;
  createdAt: string;
  updatedAt: string;
}
