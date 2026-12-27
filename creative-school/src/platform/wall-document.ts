import { z } from "zod";

export const wallColors = [
  "#f7da7b",
  "#a9d6ff",
  "#f7a8b8",
  "#c5b6fe",
  "#a2e6ba",
  "#fff8e4",
] as const;
export const wallSize = 120;
export const wallSlots = 24;
export const wallStrokeLimit = 45;
export const wallPointLimit = 160;
const coordinate = z.number().int().min(0).max(wallSize);
export const drawingSchema = z
  .array(
    z.object({
      color: z.enum(wallColors),
      width: z.number().int().min(2).max(12),
      points: z
        .array(z.tuple([coordinate, coordinate]))
        .min(1)
        .max(wallPointLimit),
    }),
  )
  .min(1)
  .max(wallStrokeLimit);
export type WallStroke = z.infer<typeof drawingSchema>[number];
export type WallTile = {
  slot: number;
  author: string;
  strokes: WallStroke[];
  mine: boolean;
};
export type WallBoard = {
  current: string;
  week: string;
  archive: string[];
  tiles: WallTile[];
};

export function wallWeek(now = new Date()) {
  const monday = new Date(now);
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}
