import {
  drawingSchema,
  wallSlots,
  wallWeek,
  type WallBoard,
} from "../src/platform/wall-document";

export async function readWall(
  db: D1Database,
  selected: string,
  uid: string | null,
  preview = false,
): Promise<WallBoard> {
  const current = wallWeek();
  const candidate = /^\d{4}-\d{2}-\d{2}$/.test(selected)
    ? new Date(selected + "T00:00:00Z")
    : null;
  const week =
    candidate &&
    Number.isFinite(candidate.getTime()) &&
    wallWeek(candidate) === selected &&
    selected < current
      ? selected
      : current;
  const [rows, archive] = await Promise.all([
    db
      .prepare(
        "SELECT w.slot,w.drawing,w.owner_id,u.display_name FROM wall_tiles w JOIN users u ON u.id=w.owner_id WHERE w.week=? ORDER BY w.slot LIMIT ?",
      )
      .bind(week, preview ? 6 : wallSlots)
      .all<{
        slot: number;
        drawing: string;
        owner_id: string;
        display_name: string;
      }>(),
    db
      .prepare(
        "SELECT DISTINCT week FROM wall_tiles WHERE week<? ORDER BY week DESC LIMIT 52",
      )
      .bind(current)
      .all<{ week: string }>(),
  ]);
  return {
    current,
    week,
    archive: archive.results.map((row) => row.week),
    tiles: rows.results.map((row) => ({
      slot: row.slot,
      author: row.display_name,
      strokes: drawingSchema.parse(JSON.parse(row.drawing)),
      mine: row.owner_id === uid,
    })),
  };
}

export async function addWallTile(
  db: D1Database,
  uid: string,
  data: Record<string, unknown>,
) {
  const week = wallWeek();
  if (data.week !== week) return "CONFLICT";
  const slot = data.slot;
  const drawing = drawingSchema.safeParse(data.strokes);
  if (
    typeof slot !== "number" ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= wallSlots ||
    !drawing.success
  )
    return "INVALID_DOCUMENT";
  const encoded = JSON.stringify(drawing.data);
  if (encoded.length > 24000) return "INVALID_DOCUMENT";
  const result = await db
    .prepare(
      "INSERT OR IGNORE INTO wall_tiles(week,slot,owner_id,drawing) VALUES(?,?,?,?)",
    )
    .bind(week, slot, uid, encoded)
    .run();
  return result.meta.changes === 1 ? null : "CONFLICT";
}

export async function removeWallTile(
  db: D1Database,
  uid: string,
  week: unknown,
) {
  if (typeof week !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(week))
    return false;
  const result = await db
    .prepare("DELETE FROM wall_tiles WHERE week=? AND owner_id=?")
    .bind(week, uid)
    .run();
  return result.meta.changes === 1;
}
