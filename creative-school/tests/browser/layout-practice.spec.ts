import { expect, test } from "@playwright/test";

test("the reference challenge uses editable layers and preserves each draft", async ({
  page,
}) => {
  await page.goto("/poster-repair");
  await expect(page).toHaveURL(/\/layout-practice$/);
  await expect(
    page.getByRole("heading", { name: "Повтори макет" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Радиосигнал", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Сравнить", exact: true }).click();
  await expect(page.locator(".layout-practice-result")).toContainText("Сходство 0%");
  await page
    .getByRole("button", { name: "Прямоугольник", exact: true })
    .click();
  await page.getByRole("button", { name: "Сравнить", exact: true }).click();
  await expect(page.locator(".layout-practice-result")).toContainText("Элементы 1/9");
  await page.getByRole("button", { name: "Наложить копию" }).click();
  await expect(
    page.getByRole("img", { name: "Твоя копия поверх образца" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Панель «Атлас»" }).click();
  await expect(
    page.getByRole("img", { name: "Панель «Атлас»", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Радиосигнал" }).click();
  await page.getByRole("button", { name: "Сравнить", exact: true }).click();
  await expect(page.locator(".layout-practice-result")).toContainText("Элементы 1/9");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
