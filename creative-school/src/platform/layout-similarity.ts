import type { DesignDoc, Shape } from "@/features/studio/DesignEditor";

const close = (delta: number, tolerance: number) =>
  Math.max(0, 1 - Math.abs(delta) / tolerance);
const mean = (scores: number[]) =>
  scores.reduce((sum, score) => sum + score, 0) / scores.length;
const color = (first: string, second: string) =>
  mean(
    [1, 3, 5].map((i) =>
      close(
        parseInt(first.slice(i, i + 2), 16) -
          parseInt(second.slice(i, i + 2), 16),
        120,
      ),
    ),
  );
const degrees = (a: number, b: number) =>
  Math.abs(((((a - b) % 360) + 540) % 360) - 180);
const normalized = (text: string | undefined) =>
  (text ?? "").trim().replace(/\s+/g, " ").toUpperCase();
type Match = {
  target: number;
  actual: number;
  geometry: number;
  finish: number;
  score: number;
};

function compare(
  reference: Shape,
  actual: Shape,
  w: number,
  h: number,
  aw: number,
  ah: number,
) {
  const geometryParts = [
    close(reference.x / w - actual.x / aw, 0.24),
    close(reference.y / h - actual.y / ah, 0.24),
    close(degrees(reference.rot ?? 0, actual.rot ?? 0), 65),
  ];
  const finishParts = [
    color(reference.fill, actual.fill),
    close((reference.op ?? 1) - (actual.op ?? 1), 0.65),
  ];
  if (reference.type === "text") {
    geometryParts.push(
      close((reference.size ?? 36) / w - (actual.size ?? 36) / aw, 0.09),
    );
    finishParts.push(
      normalized(reference.text) === normalized(actual.text) ? 1 : 0,
      (reference.font ?? "Inter, sans-serif") ===
        (actual.font ?? "Inter, sans-serif")
        ? 1
        : 0,
      (reference.bold ?? false) === (actual.bold ?? false) ? 1 : 0,
      (reference.align ?? "left") === (actual.align ?? "left") ? 1 : 0,
      close((reference.letterSpacing ?? 0) - (actual.letterSpacing ?? 0), 8),
      close((reference.lineHeight ?? 1.2) - (actual.lineHeight ?? 1.2), 0.7),
    );
  } else {
    geometryParts.push(
      close(reference.w / w - actual.w / aw, 0.26),
      close(reference.h / h - actual.h / ah, 0.26),
    );
    if (reference.type === "rect")
      geometryParts.push(close((reference.r ?? 0) - (actual.r ?? 0), 30));
    if (reference.type === "star")
      finishParts.push(
        (reference.starPoints ?? 5) === (actual.starPoints ?? 5) ? 1 : 0,
        close(
          (reference.innerRatio ?? 0.45) - (actual.innerRatio ?? 0.45),
          0.42,
        ),
      );
  }
  const sw = reference.strokeWidth ?? 0,
    actualStroke = actual.strokeWidth ?? 0;
  if (sw || actualStroke)
    finishParts.push(
      close(sw - actualStroke, 9),
      color(reference.stroke ?? "#000000", actual.stroke ?? "#000000"),
    );
  if (reference.fill2 || actual.fill2)
    finishParts.push(
      reference.fill2 && actual.fill2
        ? color(reference.fill2, actual.fill2)
        : 0,
    );
  return { geometry: mean(geometryParts), finish: mean(finishParts) };
}

export function assessLayout(reference: DesignDoc, draft: DesignDoc) {
  const w = reference.w ?? 800,
    h = reference.h ?? 500,
    aw = draft.w ?? 800,
    ah = draft.h ?? 500;
  const targets = reference.shapes.filter((shape) => !shape.hidden);
  const actual = draft.shapes.filter((shape) => !shape.hidden);
  const matches: Match[] = [];
  for (const [targetIndex, target] of targets.entries()) {
    for (const [actualIndex, candidate] of actual.entries()) {
      if (target.type !== candidate.type) continue;
      const measures = compare(target, candidate, w, h, aw, ah);
      matches.push({
        target: targetIndex,
        actual: actualIndex,
        ...measures,
        score: 0.6 * measures.geometry + 0.4 * measures.finish,
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  const seenTargets = new Set<number>(),
    seenActual = new Set<number>();
  const chosen = matches.filter((match) => {
    if (seenTargets.has(match.target) || seenActual.has(match.actual))
      return false;
    seenTargets.add(match.target);
    seenActual.add(match.actual);
    return true;
  });
  const total = Math.max(1, targets.length, actual.length);
  const elements = chosen.length / total;
  const geometry =
    chosen.reduce((sum, value) => sum + value.geometry, 0) / total;
  const finish =
    (chosen.reduce((sum, value) => sum + value.finish, 0) +
      color(reference.bg, draft.bg)) /
    (total + 1);
  let overlaps = 0,
    ordered = 0;
  for (const a of chosen) {
    const x = targets[a.target];
    if (x.type === "text") continue;
    for (const b of chosen) {
      const y = targets[b.target];
      if (
        a.target >= b.target ||
        y.type === "text" ||
        x.x >= y.x + y.w ||
        y.x >= x.x + x.w ||
        x.y >= y.y + y.h ||
        y.y >= x.y + x.h
      )
        continue;
      overlaps++;
      if (a.actual < b.actual) ordered++;
    }
  }
  const layers = overlaps ? ordered / overlaps : 1;
  const canvas = close(w / h - aw / ah, 0.75);
  const percent = (value: number) => Math.round(100 * value);
  return {
    matched: chosen.length,
    targetCount: targets.length,
    geometry: percent(geometry),
    finish: percent(finish),
    layers: overlaps ? percent(layers) : null,
    score: chosen.length
      ? percent(
          elements * 0.23 +
            geometry * 0.42 +
            finish * 0.24 +
            layers * elements * 0.08 +
            canvas * 0.03,
        )
      : 0,
  };
}
