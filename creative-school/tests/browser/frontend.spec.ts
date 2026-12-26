import { expect, test } from "@playwright/test";

test("frontend lessons run HTML and interactive TSX in an isolated preview", async ({
  page,
}) => {
  await page.goto("/programming");
  const output = page.frameLocator('iframe[title="Результат кода"]');
  await expect(
    output.getByRole("heading", { name: "Моё портфолио" }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "index.html" })
    .fill("<h1>Живой HTML</h1>");
  await expect(
    output.getByRole("heading", { name: "Живой HTML" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Направление" }).selectOption("5");
  await page.getByRole("button", { name: /Типизация состояния/ }).click();
  await output.getByRole("button", { name: "draft" }).click();
  await expect(output.getByRole("button", { name: "ready" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveAttribute(
    "sandbox",
    "allow-scripts",
  );
  await page.getByRole("button", { name: "Скрыть уроки" }).click();
  await expect(
    page.getByRole("combobox", { name: "Направление" }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Открыть уроки" }).click();
  await expect(
    page.getByRole("combobox", { name: "Направление" }),
  ).toBeVisible();
});
