import type { DesignDoc, Shape } from "@/features/studio/DesignEditor";
import { L } from "./locale";

type Block = Pick<Shape, "type" | "x" | "y" | "w" | "h" | "fill"> &
  Partial<Shape>;
const shape = (
  type: Shape["type"],
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  extra: Partial<Shape> = {},
): Block => ({ type, x, y, w, h, fill, ...extra });
const label = (
  text: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  extra: Partial<Shape> = {},
): Block =>
  shape("text", x, y, 0, 0, fill, { text, size, bold: true, ...extra });
const art = (w: number, h: number, bg: string, blocks: Block[]): DesignDoc => ({
  w,
  h,
  bg,
  shapes: blocks.map((block, index) => ({
    ...block,
    id: `reference-${index + 1}`,
  })),
});

export const layoutChallenges = [
  {
    id: "signal",
    title: L("Радиосигнал", "Radio Signal", "Радиосигнал"),
    reference: art(640, 480, "#211c35", [
      shape("rect", 33, 35, 574, 410, "#33274d", { r: 15 }),
      shape("ellipse", 348, 75, 205, 205, "#ee8057"),
      shape("ellipse", 372, 98, 158, 158, "#f8d38d"),
      shape("parallelogram", 303, 162, 273, 22, "#ede2fd", { rot: -22 }),
      shape("star", 479, 145, 115, 115, "#c8b3f0", {
        starPoints: 4,
        innerRatio: 0.28,
        rot: 14,
      }),
      shape("rect", 52, 311, 529, 3, "#bb9dea"),
      label("RADIO\nSIGNAL", 53, 76, 62, "#fff3e0", { lineHeight: 0.92 }),
      label("102.7 FM", 53, 336, 46, "#f4ce8f"),
      label("23:00 / LIVE", 54, 399, 15, "#e2cdf1", { letterSpacing: 2 }),
    ]),
  },
  {
    id: "metro",
    title: L("Билет в метро", "Metro Ticket", "Метро билеті"),
    reference: art(720, 420, "#eee5d5", [
      shape("rect", 38, 54, 644, 310, "#173f3a", { r: 28 }),
      shape("rect", 507, 54, 175, 310, "#d8e8ba", { r: 28 }),
      shape("rect", 510, 91, 5, 242, "#759778"),
      shape("ellipse", 488, 38, 46, 46, "#eee5d5"),
      shape("ellipse", 488, 342, 46, 46, "#eee5d5"),
      shape("ellipse", 65, 82, 42, 42, "#f2ce77"),
      shape("arrow", 71, 95, 30, 16, "#173f3a", { rot: -45 }),
      label("LATE\nTRAIN", 68, 145, 57, "#f8f3e6", { lineHeight: 0.92 }),
      label("LINE 04   /   00:15", 70, 306, 16, "#d8e8ba", {
        letterSpacing: 2,
      }),
      label("04", 547, 143, 75, "#173f3a"),
      label("NIGHT", 548, 242, 25, "#173f3a", { letterSpacing: 3 }),
      shape("rect", 554, 292, 72, 6, "#173f3a", { rot: -10 }),
    ]),
  },
  {
    id: "apricot",
    title: L("Абрикосовая этикетка", "Apricot Label", "Өрік жапсырмасы"),
    reference: art(660, 540, "#ebc79a", [
      shape("rect", 38, 39, 584, 462, "#fce7bd", {
        r: 24,
        stroke: "#773f35",
        strokeWidth: 3,
      }),
      shape("ellipse", 214, 94, 145, 145, "#f19d61"),
      shape("ellipse", 304, 101, 136, 136, "#cc664b"),
      shape("ellipse", 287, 71, 102, 43, "#789563", { rot: -21 }),
      shape("ellipse", 322, 70, 75, 32, "#48634c", { rot: 21 }),
      shape("ellipse", 243, 122, 34, 23, "#ffe6ae", { rot: -27, op: 0.75 }),
      shape("diamond", 100, 176, 60, 60, "#ba6147"),
      shape("diamond", 495, 176, 60, 60, "#ba6147"),
      shape("rect", 94, 386, 472, 4, "#aa7158"),
      label("APRICOT", 132, 252, 78, "#73382f", { font: "Georgia, serif" }),
      label("SMALL BATCH", 155, 403, 25, "#4a634d", { letterSpacing: 5 }),
      label("250 G", 472, 416, 18, "#73382f"),
    ]),
  },
  {
    id: "atlas",
    title: L("Панель «Атлас»", "Atlas Panel", "«Атлас» панелі"),
    reference: art(720, 480, "#121d30", [
      shape("rect", 28, 28, 664, 424, "#22334a", {
        r: 17,
        stroke: "#476580",
        strokeWidth: 2,
      }),
      shape("rect", 49, 54, 411, 371, "#19263a", { r: 12 }),
      shape("rect", 477, 54, 195, 371, "#172939", { r: 12 }),
      shape("ellipse", 106, 103, 239, 239, "#273b59", {
        stroke: "#4d7690",
        strokeWidth: 3,
      }),
      shape("ellipse", 141, 137, 170, 170, "#2b496a", {
        stroke: "#63afba",
        strokeWidth: 2,
      }),
      shape("ellipse", 178, 174, 96, 96, "#4c6e89"),
      shape("rect", 110, 213, 232, 15, "#94dbbf", { rot: -31, op: 0.8 }),
      shape("diamond", 244, 155, 55, 55, "#edfbb0", { rot: 14 }),
      shape("ellipse", 218, 213, 17, 17, "#d8f4d5"),
      label("ATLAS", 504, 90, 41, "#e5f3ff", { letterSpacing: 2 }),
      label("SCAN 07", 505, 156, 20, "#87d6c4", {
        font: '"Courier New", monospace',
      }),
      shape("rect", 506, 226, 106, 10, "#84caae", { r: 4 }),
      shape("rect", 506, 253, 133, 10, "#6394cb", { r: 4 }),
      shape("rect", 506, 280, 73, 10, "#df9b6d", { r: 4 }),
      label("NODE / 24", 69, 380, 18, "#a7bdda", {
        font: '"Courier New", monospace',
      }),
    ]),
  },
] as const;
