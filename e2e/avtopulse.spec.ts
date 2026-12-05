import { expect, test } from "@playwright/test";

const ADMIN_PASS = process.env.ADMIN_PASSWORD || "avtopulse-admin-2026";

test.describe("AvtoPulse Servis — полный E2E цикл", () => {
  test("1. Главная страница: глазоморфизм, реальные фото, цены в UZS, телефоны +998", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ташкенте");
    await expect(page.locator("header").getByText("+998 71 205 44 88")).toBeVisible();
    await expect(page.getByText(/420 000 сум/).first()).toBeVisible();
    await page.screenshot({ path: "screenshots/hero-desktop.png", fullPage: false });

    // Verify real automotive images loaded properly (naturalWidth > 0)
    const imgs = page.locator("img");
    const count = await imgs.count();
    expect(count).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < count; i++) {
      const loaded = await imgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
      expect(loaded).toBeTruthy();
    }

    // Category tab filtering
    await page.getByRole("tab", { name: "Тормоза" }).click();
    await expect(
      page.locator("#services").getByRole("heading", { name: "Обслуживание тормозной системы и проточка дисков" })
    ).toBeVisible();
    await page.getByRole("tab", { name: "Все" }).click();
    await page.waitForTimeout(300);

    await page.screenshot({ path: "screenshots/home-desktop.png", fullPage: false });
  });

  test("2. Зафиксированный AI-ассистент: DB-ответ из админки и Gemini 3.1 + автосохранение в Neon", async ({ page }) => {
    await page.goto("/");

    const toggle = page.getByTestId("ai-assistant-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();

    const panel = page.getByTestId("ai-assistant-panel");
    await expect(panel).toBeVisible();

    // Step A: Known question from Admin DB
    await panel.getByRole("button", { name: "Сколько стоит замена масла и фильтров?" }).click();
    await expect(panel.getByText("Ответ из базы админ-панели")).toBeVisible();
    await expect(panel.getByText(/420 000 сум/)).toBeVisible();

    // Step B: Novel question -> Gemini 3.1 Flash Lite -> auto-saved to DB
    const uniqueSuffix = Date.now().toString().slice(-4);
    const novelQuestion = `Сколько стоит проверка свечей на Chevrolet Cobalt код ${uniqueSuffix}?`;
    const input = panel.getByPlaceholder("Спросите про ремонт или цену...");
    await input.fill(novelQuestion);
    await panel.getByRole("button", { name: "Отправить вопрос" }).click();

    await expect(panel.getByText(/Gemini 3\.1 Flash Lite.*записано в БД/)).toBeVisible({ timeout: 30_000 });

    // Step C: Ask the exact same question again -> served from DB now
    await input.fill(novelQuestion);
    await panel.getByRole("button", { name: "Отправить вопрос" }).click();
    await expect(panel.getByText("Ответ из базы админ-панели")).toHaveCount(2);

    // Cleanup auto-saved test Q&A via admin API
    await page.request.post("/api/admin/auth", { data: { password: ADMIN_PASS } });
    const qaRes = await page.request.get("/api/admin/qa");
    const qaData = await qaRes.json();
    const created = (qaData.items || []).find((i: { question: string; id: number }) =>
      i.question.includes(uniqueSuffix)
    );
    if (created) {
      await page.request.delete(`/api/admin/qa?id=${created.id}`);
    }
  });

  test("3. Обратная связь с сайта -> сохранение в Neon -> редактирование и удаление в админке", async ({
    page,
  }) => {
    await page.goto("/");

    const uniqueName = `Клиент E2E ${Date.now().toString().slice(-4)}`;
    const form = page.getByTestId("feedback-form");
    await form.locator("#client-name").fill(uniqueName);
    await form.locator("#client-phone").fill("909998877");
    await expect(form.locator("#client-phone")).toHaveValue("+998 90 999 88 77");
    await form.locator("#car-model").fill("Chevrolet Tracker 2024");
    await form.locator("#client-message").fill("Нужна плановая проверка ходовой перед трассой.");
    await form.getByRole("button", { name: "Отправить заявку" }).click();

    await expect(form.getByText(/Заявка №\d+ принята в систему/)).toBeVisible();

    // Open Admin Panel and authenticate
    await page.goto("/admin");
    await page.locator("#admin-password").fill(ADMIN_PASS);
    await page.getByRole("button", { name: "Войти в панель" }).click();

    await expect(page.getByRole("button", { name: /Контент и прайс/ })).toBeVisible();
    await page.screenshot({ path: "screenshots/admin-desktop.png", fullPage: false });

    // Q&A CRUD in Admin
    await page.getByRole("button", { name: /База вопросов AI/ }).click();
    const qaForm = page.getByTestId("admin-qa-form");
    const qaQ = `E2E тест вопрос ${Date.now()}`;
    await qaForm.getByPlaceholder("Например: Делаете ли вы диагностику BYD?").fill(qaQ);
    await qaForm.getByPlaceholder(/byd, гибрид/).fill("тест, e2e");
    await qaForm.getByPlaceholder(/Да, диагностируем/).fill("Ответ от админа в сумах: 250 000 сум.");
    await qaForm.getByRole("button", { name: "Добавить в базу" }).click();

    const addedQaRow = page.locator("[data-testid^='qa-row-']", { hasText: qaQ }).first();
    await expect(addedQaRow).toBeVisible();
    await addedQaRow.getByRole("button", { name: "Удалить вопрос" }).click();
    await expect(addedQaRow).toHaveCount(0);

    // Feedback Messages Edit + Delete in Admin
    await page.getByRole("button", { name: /Сообщения и заявки/ }).click();
    const msgRow = page.locator("[data-testid^='msg-row-']", { hasText: uniqueName }).first();
    await expect(msgRow).toBeVisible();

    await msgRow.getByRole("button", { name: "Редактировать сообщение" }).click();
    await msgRow.locator("select").selectOption("in_progress");
    await msgRow.getByPlaceholder(/Заметка мастера/).fill("Принято в работу, Бокс 1");
    await msgRow.getByRole("button", { name: "Сохранить" }).click();
    await expect(msgRow.getByText("Принято в работу, Бокс 1")).toBeVisible();

    await msgRow.getByRole("button", { name: "Удалить сообщение" }).click();
    await expect(msgRow).toHaveCount(0);
  });

  test("4. Telegram Mini App (/tg) и API /api/health на мобильном экране", async ({ page }) => {
    const healthRes = await page.request.get("/api/health");
    expect(healthRes.ok()).toBeTruthy();
    const health = await healthRes.json();
    expect(health.dbConnected).toBe(true);
    expect(health.geminiModel).toBe("gemini-3.1-flash-lite");
    expect(health.geminiConfigured).toBe(true);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tg");

    await expect(page.getByText("Telegram Mini App")).toBeVisible();
    await expect(page.getByText(/420 000 сум/).first()).toBeVisible();

    await page.getByRole("button", { name: "Запись" }).click();
    await expect(page.getByText("Запись через Telegram")).toBeVisible();

    await page.getByRole("button", { name: "AI-мастер" }).click();
    await expect(page.getByRole("button", { name: "Спросить мастера" })).toBeVisible();

    await page.getByRole("button", { name: "Прайс (UZS)" }).click();
    await page.screenshot({ path: "screenshots/tg-mobile.png", fullPage: false });
  });
});
