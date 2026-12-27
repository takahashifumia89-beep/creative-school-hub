import { expect, test } from "@playwright/test";

test("desktop app manifest is installable and offline navigation shows a notice", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send(
    "Page.getInstallabilityErrors",
  );
  // Playwright uses a private context, where Chromium suppresses installation.
  expect(
    installabilityErrors.filter((error) => error.errorId !== "in-incognito"),
  ).toEqual([]);
  await context.setOffline(true);
  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", { name: "Нет подключения" }),
  ).toBeVisible();
});

test("iPhone and Android get the matching install action without a platform menu", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", {
      get: () =>
        location.search === "?iphone"
          ? "Mozilla/5.0 (iPhone) AppleWebKit Safari"
          : "Mozilla/5.0 (Linux; Android 14) Chrome",
    });
    if (location.search === "?android") {
      window.addEventListener("load", () => {
        const event = new Event("beforeinstallprompt", { cancelable: true });
        Object.defineProperty(event, "prompt", {
          value: async () => {
            document.documentElement.dataset.installPromptOpened = "true";
          },
        });
        window.dispatchEvent(event);
      });
    }
  });
  await page.goto("/?iphone");
  const install = page.getByRole("button", {
    name: "Установить приложение",
    exact: true,
  });
  await install.click();
  await expect(page.getByRole("status")).toContainText("На экран «Домой»");
  await page.goto("/?android");
  await install.click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-install-prompt-opened",
    "true",
  );
});

test("Android desktop mode keeps the browser install flow", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/132.0.0.0 Safari/537.36",
    });
    Object.defineProperty(navigator, "maxTouchPoints", { value: 5 });
    Object.defineProperty(navigator, "userAgentData", {
      value: {
        platform: "Linux",
        mobile: false,
        getHighEntropyValues: async () => ({
          architecture: "x86",
          bitness: "64",
        }),
      },
    });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Установить приложение", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Добавить на главный экран",
  );
});
