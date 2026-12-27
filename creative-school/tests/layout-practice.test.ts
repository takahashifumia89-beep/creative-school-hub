import test from "node:test";
import assert from "node:assert/strict";
import { designSchema } from "../src/platform/schema";
import { layoutChallenges } from "../src/platform/layout-challenges";
import { assessLayout } from "../src/platform/layout-similarity";

test("all layout references are editable documents and the score compares content rather than IDs", () => {
  for (const { reference } of layoutChallenges) {
    assert.equal(designSchema.safeParse(reference).success, true);
    const copy = {
      ...reference,
      shapes: reference.shapes.map((shape) => ({
        ...shape,
        id: crypto.randomUUID(),
      })),
    };
    assert.equal(assessLayout(reference, copy).score, 100);
    assert.equal(
      assessLayout(reference, { ...reference, shapes: [] }).score,
      0,
    );
    const moved = {
      ...copy,
      shapes: copy.shapes.map((shape) => ({ ...shape, x: shape.x + 150 })),
    };
    assert.ok(assessLayout(reference, moved).score < 95);
    const reversed = { ...copy, shapes: copy.shapes.toReversed() };
    assert.ok(assessLayout(reference, reversed).score < 100);
  }
});
