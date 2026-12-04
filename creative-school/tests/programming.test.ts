import assert from "node:assert/strict";
import { test } from "node:test";
import { trace } from "../src/features/programming/algorithms";

test("search traces count comparisons for present and absent targets", () => {
  const input = [2, 5, 8, 12, 17, 23, 31, 44];
  const linear = trace("linear", input, 23).at(-1);
  const binary = trace("binary", input, 23).at(-1);
  assert.deepEqual([linear?.comparisons, binary?.comparisons], [6, 2]);
  assert.equal(linear?.found, 5);
  assert.equal(binary?.found, 5);
  assert.equal(trace("binary", input, 24).at(-1)?.found, -1);
});

test("both sorting traces preserve the input and accurately count adjacent swaps", () => {
  const input = [3, -1, 3, 1];
  for (const algorithm of ["bubble", "insertion"] as const) {
    const steps = trace(algorithm, input, 0);
    assert.deepEqual(input, [3, -1, 3, 1]);
    assert.deepEqual(steps.at(-1)?.values, [-1, 1, 3, 3]);
    assert.equal(steps.at(-1)?.swaps, 3);
    assert.equal(trace(algorithm, [1, 2, 3], 0).at(-1)?.swaps, 0);
  }
});
