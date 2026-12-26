import { expect, test } from "@playwright/test";

test("frontend lessons run HTML and interactive TSX in an isolated preview", async ({
  page,
  request,
}) => {
  const signup = await request.post("/api/auth/signup", {
    data: {
      email: `web-${crypto.randomUUID()}@example.test`,
      password: "Workshop-demo-2026!",
      displayName: "Web Student",
    },
    headers: { "CF-Connecting-IP": "2001:db8::ca6" },
  });
  expect(signup.status()).toBe(201);
  const token = signup.headers()["set-cookie"].match(/cs_session=([^;]+)/)![1];
  await page
    .context()
    .addCookies([
      { name: "cs_session", value: token, domain: "localhost", path: "/" },
    ]);
  await page.goto("/programming");
  await expect(page.locator("[data-workspace-sidebar]")).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Page structure", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "ҚАЗ", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Бет құрылымы", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "RU", exact: true }).click();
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
