import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const k = trimmed.slice(0, eqIdx).trim();
    const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is missing in environment or .env.local");
  process.exit(1);
}

const sql = neon(databaseUrl);

const CONTENT_ENTRIES = [
  ["brand_name", "AvtoPulse Servis", "Название сервиса"],
  ["hero_title", "Точный автосервис в Ташкенте с прозрачной сметой в сумах", "Главный заголовок"],
  [
    "hero_subtitle",
    "Компьютерная диагностика, регламентное ТО, ремонт двигателя и ходовой для Chevrolet, Kia, Hyundai, BYD и европейских авто.",
    "Подзаголовок Hero",
  ],
  ["promo_text", "Бесплатная компьютерная диагностика при записи на плановое ТО в этом месяце", "Плашка акции"],
  ["phone", "+998 71 205 44 88", "Телефон приёмки (+998)"],
  ["address", "г. Ташкент, Юнусабадский р-н, ул. Амира Темура, 118Б", "Адрес техцентра"],
  ["work_hours", "Пн–Сб: 09:00 – 20:00, Вс: 10:00 – 17:00", "График работы"],
  ["warranty_label", "Гарантия на работы 12 месяцев или 20 000 км", "Условия гарантии"],
];

for (const [key, value, label] of CONTENT_ENTRIES) {
  await sql`
    INSERT INTO site_content (key, value, label)
    VALUES (${key}, ${value}, ${label})
    ON CONFLICT (key) DO NOTHING
  `;
}

const SERVICES = [
  {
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

for (const s of SERVICES) {
  await sql`
    INSERT INTO services (slug, title, category, description, price_uzs, duration_min, image_url, is_featured, sort_order)
    VALUES (${s.slug}, ${s.title}, ${s.category}, ${s.description}, ${s.priceUzs}, ${s.durationMin}, ${s.imageUrl}, ${s.isFeatured}, ${s.sortOrder})
    ON CONFLICT (slug) DO NOTHING
  `;
}

const existingQa = await sql`SELECT COUNT(*)::int AS cnt FROM qa_knowledge`;
if ((existingQa[0]?.cnt ?? 0) === 0) {
  await sql`
    INSERT INTO qa_knowledge (question, normalized_question, keywords, answer, source, hits)
    VALUES
      (
        'Сколько стоит замена масла и фильтров?',
        'сколько стоит замена масла и фильтров',
        'масло, фильтр, то, замена масла, сколько стоит',
        'Стоимость регламентного ТО (замена масла в двигателе, масляного, воздушного и салонного фильтров + осмотр ходовой по 28 точкам) составляет от 420 000 сум без учёта расходников. Точную смету под вашу модель рассчитаем до начала работ.',
        'admin',
        14
      ),
      (
        'Где вы находитесь и какой график работы?',
        'где вы находитесь и какой график работы',
        'адрес, график, время работы, юнусабад, ташкент, телефон',
        'Мы находимся в Ташкенте: Юнусабадский район, ул. Амира Темура, 118Б. Работаем Пн–Сб с 09:00 до 20:00, в воскресенье с 10:00 до 17:00. Телефон приёмки: +998 71 205 44 88.',
        'admin',
        9
      ),
      (
        'Есть ли гарантия на выполненные работы?',
        'есть ли гарантия на выполненные работы',
        'гарантия, чек, качество, сколько гарантия',
        'Да, на все слесарные работы, ремонт двигателя и ходовой действует официальная гарантия 12 месяцев или 20 000 км пробега с выдачей заказ-наряда.',
        'admin',
        6
      )
  `;
}

const existingMsg = await sql`SELECT COUNT(*)::int AS cnt FROM feedback_messages`;
if ((existingMsg[0]?.cnt ?? 0) === 0) {
  await sql`
    INSERT INTO feedback_messages (client_name, phone, car_model, service_title, message, status, admin_note, source, telegram_user_id, telegram_sent)
    VALUES
      (
        'Тимур Каримов',
        '+998 90 412 88 15',
        'Chevrolet Malibu 2 (2022)',
        'Регламентное ТО: замена масла и всех фильтров',
        'Пробег 45 000 км, хочу записаться на субботу к 10:00 и проверить тормозные колодки.',
        'new',
        '',
        'website',
        '',
        true
      ),
      (
        'Азиза Рахимова',
        '+998 93 551 19 40',
        'BYD Song Plus DM-i',
        '3D развал-схождение и дефектовка ходовой',
        'После наезда на яму тянет руль немного вправо, нужна проверка.',
        'in_progress',
        'Подтверждено на 15:30, бокс 2',
        'telegram_mini_app',
        '518294012',
        true
      )
  `;
}

console.log("Seeded Neon PostgreSQL database cleanly.");
