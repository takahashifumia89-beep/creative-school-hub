import test from "node:test";
import assert from "node:assert/strict";
import { layoutPracticeStorageKeys } from "../src/platform/layout-practice-storage";

test("layout practice drafts and project references are isolated per account", () => {
  const first = layoutPracticeStorageKeys("poster-01", "user-a");
  const second = layoutPracticeStorageKeys("poster-01", "user-b");

  assert.notEqual(first.draft, second.draft);
  assert.notEqual(first.project, second.project);
  assert.equal(first.project, "csh-layout-project:user-a:poster-01");
});

test("guest layout practice keeps its existing local draft key without a project reference", () => {
  assert.deepEqual(layoutPracticeStorageKeys("poster-01"), {
    draft: "csh-layout-practice:poster-01",
    project: null,
  });
});
