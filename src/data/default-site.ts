import type { FeedbackMessageItem, QaKnowledgeItem, ServiceItem, SiteContentMap } from "@/types";

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  brand_name: "AvtoPulse Servis",
  hero_title: "Точный автосервис в Ташкенте с прозрачной сметой в сумах",
  hero_subtitle:
    "Компьютерная диагностика, регламентное ТО, ремонт двигателя и ходовой для Chevrolet, Kia, Hyundai, BYD и европейских авто.",
  promo_text: "Бесплатная компьютерная диагностика при записи на плановое ТО в этом месяце",
  phone: "+998 71 205 44 88",
  address: "г. Ташкент, Юнусабадский р-н, ул. Амира Темура, 118Б",
  work_hours: "Пн–Сб: 09:00 – 20:00, Вс: 10:00 – 17:00",
  warranty_label: "Гарантия на работы 12 месяцев или 20 000 км",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    slug: "kompleksnaya-kompyuternaya-diagnostika",
    title: "Компьютерная диагностика OBD-II и осциллография",
    category: "Диагностика",
    description:
      "Полное чтение блоков управления (ДВС, АКПП, ABS, климат), тест исполнительных механизмов и распечатка отчёта по ошибкам.",
    priceUzs: 180000,
    durationMin: 40,
    imageUrl: "/images/service-diagnostics.jpg",
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "reglamentnoe-to-maslo-filtry",
    title: "Регламентное ТО: замена масла и всех фильтров",
    category: "ТО",
    description:
      "Замена синтетического масла (5W-30 / 0W-20), масляного, воздушного и салонного фильтров, проверка 28 контрольных точек подвески.",
    priceUzs: 420000,
    durationMin: 60,
    imageUrl: "/images/service-engine.jpg",
    isFeatured: true,
    sortOrder: 2,
  },
  {
    id: 3,
    slug: "zamena-tormoznyh-kolodok-i-diskov",
    title: "Обслуживание тормозной системы и проточка дисков",
    category: "Тормоза",
    description:
      "Замена передних и задних колодок, смазка направляющих суппортов термостойким составом, прокачка жидкости DOT 4.",
    priceUzs: 310000,
    durationMin: 75,
    imageUrl: "/images/service-brakes.jpg",
    isFeatured: true,
    sortOrder: 3,
  },
  {
    id: 4,
    slug: "3d-razval-shozhdenie-i-diagnostika-hodovoy",
    title: "3D развал-схождение и дефектовка ходовой",
    category: "Ходовая",
    description:
      "Проверка сайлентблоков, шаровых опор, стоек стабилизатора на подъёмнике и высокоточная настройка углов установки колёс.",
    priceUzs: 260000,
    durationMin: 50,
    imageUrl: "/images/service-suspension.jpg",
    isFeatured: true,
    sortOrder: 4,
  },
  {
    id: 5,
    slug: "zamena-grm-i-cepi-dvigatelya",
    title: "Замена ремня или цепи ГРМ и помпы охлаждения",
    category: "Двигатель",
    description:
      "Выставление фаз газораспределения динамометрическим инструментом, замена роликов, натяжителя и антифриза.",
    priceUzs: 1450000,
    durationMin: 240,
    imageUrl: "/images/service-engine.jpg",
    isFeatured: false,
    sortOrder: 5,
  },
  {
    id: 6,
    slug: "zapravka-i-chistka-avtokondicionera",
    title: "Антибактериальная чистка и заправка климат-контроля",
    category: "Климат",
    description:
      "Вакуумирование магистрали, проверка герметичности ультрафиолетом, заправка фреоном R134a / R1234yf и озонирование салона.",
    priceUzs: 380000,
    durationMin: 60,
    imageUrl: "/images/service-diagnostics.jpg",
    isFeatured: false,
    sortOrder: 6,
  },
];

export const DEFAULT_QA: QaKnowledgeItem[] = [
  {
    id: 1,
    question: "Сколько стоит замена масла и фильтров?",
    normalizedQuestion: "сколько стоит замена масла и фильтров",
    keywords: "масло, фильтр, то, замена масла, сколько стоит",
    answer:
      "Стоимость регламентного ТО (замена масла в двигателе, масляного, воздушного и салонного фильтров + осмотр ходовой по 28 точкам) составляет от 420 000 сум без учёта расходников или под ключ с оригинальным маслом. Точную сумму под вашу марку рассчитает мастер за 2 минуты.",
    source: "admin",
    hits: 14,
    createdAt: "2026-12-01T09:00:00Z",
    updatedAt: "2026-12-01T09:00:00Z",
  },
  {
    id: 2,
    question: "Где вы находитесь и какой график работы?",
    normalizedQuestion: "где вы находитесь и какой график работы",
    keywords: "адрес, график, время работы, юнусабад, ташкент, телефон",
    answer:
      "Мы находимся в Ташкенте: Юнусабадский район, ул. Амира Темура, 118Б. Работаем Пн–Сб с 09:00 до 20:00, в воскресенье с 10:00 до 17:00. Телефон приёмки: +998 71 205 44 88.",
    source: "admin",
    hits: 9,
    createdAt: "2026-12-01T09:00:00Z",
    updatedAt: "2026-12-01T09:00:00Z",
  },
  {
    id: 3,
    question: "Есть ли гарантия на выполненные работы?",
    normalizedQuestion: "есть ли гарантия на выполненные работы",
    keywords: "гарантия, чек, качество, сколько гарантия",
    answer:
      "Да, на все слесарные работы, ремонт двигателя и ходовой действует официальная гарантия 12 месяцев или 20 000 км пробега с выдачей заказ-наряда.",
    source: "admin",
    hits: 6,
    createdAt: "2026-12-01T09:00:00Z",
    updatedAt: "2026-12-01T09:00:00Z",
  },
];

export const DEFAULT_MESSAGES: FeedbackMessageItem[] = [
  {
    id: 1,
    clientName: "Тимур Каримов",
    phone: "+998 90 412 88 15",
    carModel: "Chevrolet Malibu 2 (2022)",
    serviceTitle: "Регламентное ТО: замена масла и всех фильтров",
    message: "Пробег 45 000 км, хочу записаться на субботу к 10:00 и проверить тормозные колодки.",
    status: "new",
    adminNote: "",
    source: "website",
    telegramUserId: "",
    telegramSent: true,
    createdAt: "2026-12-05T08:30:00Z",
    updatedAt: "2026-12-05T08:30:00Z",
  },
  {
    id: 2,
    clientName: "Азиза Рахимова",
    phone: "+998 93 551 19 40",
    carModel: "BYD Song Plus DM-i",
    serviceTitle: "3D развал-схождение и дефектовка ходовой",
    message: "После наезда на яму тянет руль немного вправо, нужна проверка.",
    status: "in_progress",
    adminNote: "Подтверждено на 15:30, бокс 2",
    source: "telegram_mini_app",
    telegramUserId: "518294012",
    telegramSent: true,
    createdAt: "2026-12-04T14:15:00Z",
    updatedAt: "2026-12-04T15:00:00Z",
  },
];
