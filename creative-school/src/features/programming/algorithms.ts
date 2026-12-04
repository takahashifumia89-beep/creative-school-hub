export type Step = {
  values: number[];
  active: number[];
  comparisons: number;
  swaps: number;
  range?: [number, number];
  found?: number;
};
export type Algorithm = "linear" | "binary" | "bubble" | "insertion";

export function trace(
  algorithm: Algorithm,
  input: number[],
  target: number,
): Step[] {
  const values = [...input];
  const steps: Step[] = [];
  let comparisons = 0,
    swaps = 0;
  const push = (active: number[], extra: Partial<Step> = {}) =>
    steps.push({ values: [...values], active, comparisons, swaps, ...extra });
  push([]);
  if (algorithm === "linear" || algorithm === "binary") {
    let low = 0,
      high = values.length - 1;
    while (low <= high) {
      const index = algorithm === "binary" ? Math.floor((low + high) / 2) : low;
      comparisons++;
      const match = values[index] === target;
      push([index], { range: [low, high], found: match ? index : undefined });
      if (match) return steps;
      if (algorithm === "binary" && values[index] > target) high = index - 1;
      else low = index + 1;
    }
    push([], { range: [low, high], found: -1 });
    return steps;
  }

  const compare = (left: number, right: number) => {
    comparisons++;
    if (values[left] <= values[right]) {
      push([left, right]);
      return false;
    }
    [values[left], values[right]] = [values[right], values[left]];
    swaps++;
    push([left, right]);
    return true;
  };
  if (algorithm === "bubble") {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false;
      for (let i = 0; i < end; i++) changed = compare(i, i + 1) || changed;
      if (!changed) break;
    }
  } else {
    for (let i = 1; i < values.length; i++) {
      for (let j = i; j > 0 && compare(j - 1, j); j--) {
        /* move the item left */
      }
    }
  }
  push([]);
  return steps;
}
