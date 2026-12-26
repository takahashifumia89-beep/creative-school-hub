import { expect, test } from "@playwright/test";

test("signed-in landing, Spark navigation, web courses and painting work together", async ({
  page,
  request,
}) => {
  const signup = await request.post("/api/auth/signup", {
    data: {
      email: `expanded-${crypto.randomUUID()}@example.test`,
      password: "Workshop-demo-2026!",
      displayName: "Studio learner",
    },
    headers: { "CF-Connecting-IP": "2001:db8::c528" },
  });
  expect(signup.status()).toBe(201);
  const token = signup.headers()["set-cookie"].match(/cs_session=([^;]+)/)![1];
  await page
    .context()
    .addCookies([
      { name: "cs_session", value: token, domain: "localhost", path: "/" },
    ]);
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Войти", exact: true }),
  ).toHaveAttribute("href", "/dashboard");
  await expect(
    page.getByRole("link", { name: "Программирование", exact: true }),
  ).toHaveCount(0);
  await page.goto("/spark");
  await expect(page.locator("[data-workspace-sidebar]")).toBeVisible();
  await page.goto("/learn");
  await page.locator('a[href="/programming?track=tsx"]').click();
  await expect(page.getByRole("combobox", { name: "Направление" })).toHaveValue(
    "5",
  );
  await page
    .getByRole("button", { name: "Свободная практика", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "App.tsx" })
    .fill("export default function App(){ return <h1>Free code</h1>; }");
  await expect(
    page.frameLocator('iframe[title="Результат кода"]').getByText("Free code"),
  ).toBeVisible();
  await page.goto("/studio/painting");
  const canvas = page.getByLabel("Холст для рисования");
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 50, box.y + 50);
  await page.mouse.down();
  await page.mouse.move(box.x + 130, box.y + 100, { steps: 6 });
  await page.mouse.up();
  const undo = page.getByRole("button", { name: "Отменить", exact: true });
  await expect(undo).toBeEnabled();
  await undo.click();
  await page.getByRole("button", { name: "Повторить", exact: true }).click();
  const item = page.waitForEvent("download");
  await page.getByRole("button", { name: "PNG", exact: true }).click();
  expect((await item).suggestedFilename()).toBe("painting.png");
  await page.locator("#studio-document-title").fill("Рисунок для портфолио");
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page).toHaveURL(/\/studio\/painting\?project=/);
  await expect(page.locator(".studio-save-status")).toHaveText("Сохранено");
  const paintingUrl = page.url();
  await page.goto("/projects");
  await page
    .getByRole("link", { name: "Рисунок для портфолио", exact: true })
    .click();
  await expect(page).toHaveURL(paintingUrl);
  await expect
    .poll(() =>
      canvas.evaluate((node: HTMLCanvasElement) => {
        const rgba = node
          .getContext("2d")!
          .getImageData(0, 0, node.width, node.height).data;
        return rgba.some((channel, i) => i % 4 === 3 && channel > 0);
      }),
    )
    .toBe(true);
  await page.route("**/api/assistant", (route) =>
    route.fulfill({
      json:
        route.request().method() === "GET"
          ? { available: true, dailyLimit: 20 }
          : { reply: "Откройте раздел «Обучение».", truncated: false },
    }),
  );
  await page.getByRole("button", { name: "ИИ-помощник", exact: true }).click();
  const chat = page.getByRole("complementary", { name: "ИИ-помощник" });
  await chat.getByLabel("Вопрос помощнику").fill("Где найти уроки?");
  await chat.getByRole("button", { name: "Отправить", exact: true }).click();
  await expect(chat).toContainText("Откройте раздел «Обучение».");
});
