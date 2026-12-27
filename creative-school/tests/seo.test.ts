import test from "node:test";
import assert from "node:assert/strict";
import { seoResponse } from "../worker/index";

test("robots.txt advertises a sitemap at the request host", async () => {
  const response = seoResponse(new Request("https://school.example/robots.txt"));
  assert.ok(response);
  assert.match(await response.text(), /Sitemap: https:\/\/school\.example\/sitemap\.xml/);
});

test("sitemap lists only public routes on the request host", async () => {
  const response = seoResponse(new Request("https://school.example/sitemap.xml"));
  assert.ok(response);
  const xml = await response.text();
  assert.match(xml, /https:\/\/school\.example\/programming/);
  assert.doesNotMatch(xml, /\/dashboard|\/settings|\/auth/);
});

test("SEO endpoints reject non-GET methods", () => {
  assert.equal(
    seoResponse(new Request("https://school.example/sitemap.xml", { method: "POST" })),
    undefined,
  );
});
