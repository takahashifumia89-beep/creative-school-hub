import { expect, test } from "@playwright/test";

test("a drawing appears on the public wall and only its author can remove it", async ({
  page,
  request,
  browser,
}) => {
  const signup = await request.post("/api/auth/signup", {
    headers: { "CF-Connecting-IP": "2001:db8::4321" },
    data: {
      email: `wall-${crypto.randomUUID()}@example.test`,
      password: "Wall-workshop-2026!",
      displayName: "Night illustrator",
    },
  });
  expect(signup.status()).toBe(201);
  const cookie = signup.headers()["set-cookie"].match(/cs_session=([^;]+)/)![1];
  await page
    .context()
    .addCookies([
      { name: "cs_session", value: cookie, domain: "localhost", path: "/" },
    ]);
  await page.goto("/wall");
  await page.getByRole("button", { name: "Добавить рисунок" }).click();
  const canvas = page.getByRole("img", { name: "Холст стены" });
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 70, box.y + 65, { steps: 7 });
  await page.mouse.up();
  await page.getByRole("button", { name: "На стену" }).click();
  await expect(
    page.getByRole("img", { name: "Night illustrator" }),
  ).toBeVisible();

  const guest = await browser.newPage({ baseURL: "http://localhost:8790" });
  try {
    await guest.goto("/wall");
    await expect(
      guest.getByRole("img", { name: "Night illustrator" }),
    ).toBeVisible();
    await expect(
      guest.getByRole("button", { name: "Снять рисунок" }),
    ).toHaveCount(0);
    const response = await guest.request.get("/api/wall");
    const board = await response.json();
    expect(board.tiles[0]).toMatchObject({
      author: "Night illustrator",
      mine: false,
    });
    expect(board.tiles[0]).not.toHaveProperty("owner_id");
    expect(
      (
        await guest.request.delete("/api/wall", { data: { week: board.week } })
      ).status(),
    ).toBe(401);
    const owner = { Cookie: "cs_session=" + cookie };
    expect(
      (
        await page.request.post("/api/wall", {
          headers: owner,
          data: { week: board.week, slot: 5, strokes: board.tiles[0].strokes },
        })
      ).status(),
    ).toBe(409);
  } finally {
    await guest.close();
  }

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Снять рисунок" }).click();
  await expect(
    page.getByRole("img", { name: "Night illustrator" }),
  ).toHaveCount(0);
});
