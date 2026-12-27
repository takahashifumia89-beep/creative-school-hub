import { expect, test } from "@playwright/test";

test("a signed-in reader can report a public project and cannot access moderation", async ({
  page,
  request,
}) => {
  const signup = await request.post("/api/auth/signup", {
    headers: { "CF-Connecting-IP": "2001:db8::4231" },
    data: {
      email: `report-${crypto.randomUUID()}@example.test`,
      password: "Moderation-example-2026!",
      displayName: "Reader",
    },
  });
  expect(signup.status()).toBe(201);
  const token = signup.headers()["set-cookie"].match(/cs_session=([^;]+)/)![1];
  const headers = { Cookie: "cs_session=" + token };
  const draft = await request.post("/api/projects", {
    headers,
    data: { title: "Demo art", kind: "notes", content: "Example" },
  });
  expect(draft.status()).toBe(201);
  const { id, version } = await draft.json();
  const report = { kind: "project", target: id, reason: "spam" };
  expect(
    (await request.post("/api/reports", { headers, data: report })).status(),
  ).toBe(404);
  expect(
    (
      await request.patch(`/api/projects/${id}`, {
        headers,
        data: { version, status: "published", visibility: "public" },
      })
    ).status(),
  ).toBe(200);
  expect((await request.get("/api/admin/reports", { headers })).status()).toBe(
    403,
  );
  await page
    .context()
    .addCookies([
      { name: "cs_session", value: token, domain: "localhost", path: "/" },
    ]);
  await page.goto(`/p/${id}`);
  await page.getByRole("button", { name: "Пожаловаться", exact: true }).click();
  await page.getByLabel("Причина").selectOption("spam");
  await page.getByRole("button", { name: "Отправить", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Жалоба отправлена" }),
  ).toBeVisible();
});
