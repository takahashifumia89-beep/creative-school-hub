import { expect, test } from "@playwright/test";

test("a guest can repair a poster, compare the original and keep their result", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: /Сломанная афиша/ }).click();
  const title = page.getByRole("heading", { name: "Сломанная афиша" });
  await expect(title).toBeVisible();
  await page.getByRole("button", { name: "Проверить афишу" }).click();
  await expect(page.getByText("○ Контраст даты")).toBeVisible();
  await page.getByRole("button", { name: "Слева", exact: true }).click();
  await page.getByRole("button", { name: "Крупный", exact: true }).click();
  await page.getByRole("button", { name: "#f2ecff", exact: true }).click();
  const poster = page.getByRole("article", { name: "Предпросмотр афиши" });
  await expect(poster).toHaveAttribute("data-align", "left");
  await page.getByRole("button", { name: "Исходник", exact: true }).click();
  await expect(poster).toHaveAttribute("data-align", "right");
  await page.getByRole("button", { name: "К правкам", exact: true }).click();
  await expect(poster).toHaveAttribute("data-align", "left");
  await page.getByRole("button", { name: "Проверить афишу" }).click();
  await expect(page.getByText("Афиша готова", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Следующая афиша", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Тихий сад" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("1/3", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
