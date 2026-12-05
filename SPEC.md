# SPEC — Техническая спецификация AvtoPulse Servis

## 1. Стек технологий
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + CSS-переменные + архитектурный Glassmorphism (`backdrop-filter: blur(16px)`)
- **Design Guardrails**: локальные скиллы `.agents/skills/unslop` и `.agents/skills/frontend-design`
- **Animation**: `motion` (`motion/react` с `MotionConfig reducedMotion="user"`, кривая `cubic-bezier(0.22, 1, 0.36, 1)`)
- **Icons**: `lucide-react` (единый размер 16–18px, strokeWidth `1.5`, без эмодзи-иконок в UI)
- **Database**: Neon PostgreSQL (`@neondatabase/serverless`), управление проектом и ветками через `neonctl` CLI
- **AI Engine**: Google Gemini API (`gemini-3.1-flash-lite` через `@google/genai`, с поддержкой опционального Groq fallback при наличии `GROQ_API_KEY`)
- **Telegram**: Telegram Bot API + Telegram Mini App SDK (`telegram-web-app.js`), серверная проверка `initData` HMAC-SHA256
- **Testing & Quality**: TypeScript (`tsc --noEmit`), ESLint (`eslint .`), Playwright E2E (`@playwright/test`)

---

## 2. Визуальная система (Design Tokens)
- **Палитра**:
  - `--bg-base`: `#0B0D11` (глубокий графит бокса)
  - `--bg-elevated`: `#131720`
  - `--glass-bg`: `rgba(19, 23, 32, 0.68)`
  - `--glass-bg-strong`: `rgba(17, 21, 29, 0.86)`
  - `--hairline`: `rgba(242, 244, 247, 0.09)`
  - `--text-primary`: `#F2F4F7`
  - `--text-secondary`: `#9CA3AF`
  - `--text-muted`: `#6B7280`
  - `--accent`: `#E85D04` (сигнальный оранжевый Brembo / калипера), hover `#CF5203`
  - `--status-ok`: `#10B981`, `--status-danger`: `#EF4444`
- **Типографика**:
  - Основной шрифт: `Golos Text` (Cyrillic + Latin, веса 400, 500, 600)
  - Моноширинный: `JetBrains Mono` (`tabular-nums` для цен в `UZS`, номеров `+998` и ID заявок)
- **Сетка и радиусы**:
  - 4px spacing scale; вложенные радиусы: `panel 16–20px`, `card 12–16px`, `control 8–10px`

---

## 3. Схема базы данных Neon PostgreSQL (`db/schema.sql`)

### 3.1. `site_content`
| Поле | Тип | Описание |
|------|-----|----------|
| `key` | `TEXT PRIMARY KEY` | Ключ блока (`hero_title`, `hero_subtitle`, `phone`, `address`, `work_hours`, `promo_badge`, `promo_text`) |
| `value` | `TEXT NOT NULL` | Актуальный текст/значение |
| `label` | `TEXT NOT NULL` | Человекочитаемое название для админки |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Дата обновления |

### 3.2. `services`
| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `SERIAL PRIMARY KEY` | ID услуги |
| `slug` | `TEXT UNIQUE NOT NULL` | URL-ключ |
| `title` | `TEXT NOT NULL` | Название услуги |
| `category` | `TEXT NOT NULL` | Категория (`ТО`, `Двигатель`, `Тормоза`, `Ходовая`, `Диагностика`, `Климат`) |
| `description` | `TEXT NOT NULL` | Описание работ |
| `price_uzs` | `INTEGER NOT NULL` | Цена в Узбекских сумах (напр. `450000`) |
| `duration_min` | `INTEGER NOT NULL` | Длительность (мин) |
| `image_url` | `TEXT NOT NULL` | Путь к фото (`/images/...`) |
| `is_featured` | `BOOLEAN DEFAULT FALSE` | Показывать в топе |
| `sort_order` | `INTEGER DEFAULT 0` | Порядок вывода |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Время обновления |

### 3.3. `qa_knowledge`
| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `SERIAL PRIMARY KEY` | ID записи |
| `question` | `TEXT NOT NULL` | Вопрос пользователя |
| `normalized_question` | `TEXT NOT NULL` | Нормализованный вопрос для быстрого сопоставления |
| `keywords` | `TEXT DEFAULT ''` | Ключевые слова через запятую |
| `answer` | `TEXT NOT NULL` | Ответ ассистента |
| `source` | `TEXT NOT NULL DEFAULT 'admin'` | `'admin'` или `'gemini'` |
| `hits` | `INTEGER DEFAULT 0` | Сколько раз выдан пользователям |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Создано |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Обновлено |

### 3.4. `feedback_messages`
| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `SERIAL PRIMARY KEY` | ID обращения |
| `client_name` | `TEXT NOT NULL` | Имя клиента |
| `phone` | `TEXT NOT NULL` | Телефон `+998 XX XXX XX XX` |
| `car_model` | `TEXT DEFAULT ''` | Марка и модель авто |
| `service_title` | `TEXT DEFAULT ''` | Выбранная услуга |
| `message` | `TEXT NOT NULL` | Комментарий / сообщение пользователя |
| `status` | `TEXT NOT NULL DEFAULT 'new'` | `'new'`, `'in_progress'`, `'done'` |
| `admin_note` | `TEXT DEFAULT ''` | Заметка администратора |
| `source` | `TEXT NOT NULL DEFAULT 'website'` | `'website'` или `'telegram_mini_app'` |
| `telegram_user_id` | `TEXT DEFAULT ''` | ID пользователя Telegram (если из Mini App) |
| `telegram_sent` | `BOOLEAN DEFAULT FALSE` | Отправлено ли в бота |
| `created_at` | `TIMESTAMPTZ DEFAULT NOW()` | Создано |
| `updated_at` | `TIMESTAMPTZ DEFAULT NOW()` | Обновлено |

---

## 4. API-контракты

| Метод & Путь | Назначение |
|---|---|
| `GET /api/health` | Статус сервиса, Neon DB, `gemini-3.1-flash-lite`, Telegram bot |
| `GET /api/site` | Публичные настройки контента + активный список услуг в UZS |
| `POST /api/assistant` | 1) Поиск в `qa_knowledge` Neon DB; 2) если нет — запрос к `gemini-3.1-flash-lite` (или Groq fallback) + запись Q&A в `qa_knowledge` |
| `POST /api/feedback` | Валидация `+998`, сохранение в `feedback_messages` (Neon) + отправка в Telegram-бота |
| `POST /api/admin/auth` | Проверка пароля админки, установка HttpOnly cookie |
| `GET, PATCH /api/admin/content` | Чтение и обновление `site_content` и `services` |
| `GET, POST, PATCH, DELETE /api/admin/qa` | Полный CRUD базы знаний AI-ассистента |
| `GET, PATCH, DELETE /api/admin/messages` | Просмотр, редактирование и удаление сообщений пользователей |
| `POST /api/tg/verify` | Криптографическая проверка `Telegram.WebApp.initData` (HMAC-SHA256) |
| `POST /api/telegram/webhook` | Webhook бота для `/start` и открытия Telegram Mini App (`web_app` кнопка) |

---

## 5. Локальный Fallback при разработке / без env
Если в локальной тестовой среде (например, без заданных секретов на CI) отсутствует переменная окружения, `/api/health` честно сообщает статус конфигурации, а для Neon DB используется реальный `DATABASE_URL` в `.env.local` (создаётся через `neonctl` CLI в Шаге 3).
