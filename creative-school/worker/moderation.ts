const reasons = ["unsafe", "personal", "spam", "other"];
const kinds = ["project", "offer", "wall"] as const;
type Kind = (typeof kinds)[number];
type Report = {
  id: string;
  kind: Kind;
  target: string;
  revision: string;
  reason: string;
  created_at: string;
};
const wallTarget = /^(\d{4}-\d{2}-\d{2}):([0-9]|1\d|2[0-3])$/;
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });

async function drawingRevision(drawing: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(drawing),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function publicRevision(db: D1Database, kind: Kind, id: string) {
  if (kind === "wall") {
    const location = id.match(wallTarget);
    if (!location) return undefined;
    const tile = await db
      .prepare("SELECT drawing FROM wall_tiles WHERE week=? AND slot=?")
      .bind(location[1], Number(location[2]))
      .first<{ drawing: string }>();
    return tile ? drawingRevision(tile.drawing) : undefined;
  }
  if (!/^[\w-]{1,80}$/.test(id)) return undefined;
  const row = await db
    .prepare(
      kind === "project"
        ? "SELECT version FROM projects WHERE id=? AND status='published' AND visibility IN ('public','unlisted')"
        : "SELECT version FROM service_offers WHERE id=? AND active=1",
    )
    .bind(id)
    .first<{ version: number }>();
  return row ? String(row.version) : undefined;
}

export async function reportContent(
  db: D1Database,
  uid: string,
  data: Record<string, unknown>,
) {
  const { kind, target, reason } = data;
  if (
    !kinds.includes(kind as Kind) ||
    typeof target !== "string" ||
    typeof reason !== "string" ||
    !reasons.includes(reason)
  )
    return reply({ error: "INVALID_INPUT" }, 400);
  const revision = await publicRevision(db, kind as Kind, target);
  if (revision === undefined) return reply({ error: "NOT_FOUND" }, 404);
  await db
    .prepare(
      "INSERT OR IGNORE INTO moderation_reports(id,reporter_id,kind,target,revision,reason,created_at) VALUES(?,?,?,?,?,?,?)",
    )
    .bind(
      crypto.randomUUID(),
      uid,
      kind,
      target,
      revision,
      reason,
      new Date().toISOString(),
    )
    .run();
  return reply({ ok: true }, 201);
}

export async function reviewReports(
  db: D1Database,
  uid: string,
  method: string,
  data: Record<string, unknown>,
) {
  const profile = await db
    .prepare("SELECT role FROM profiles WHERE user_id=?")
    .bind(uid)
    .first<{ role: string }>();
  if (profile?.role !== "admin") return reply({ error: "FORBIDDEN" }, 403);
  if (method === "GET") {
    const result = await db
      .prepare(
        "SELECT id,kind,target,reason,created_at FROM moderation_reports WHERE outcome='open' ORDER BY created_at LIMIT 50",
      )
      .all();
    return reply(result.results);
  }
  if (
    method !== "PATCH" ||
    typeof data.id !== "string" ||
    (data.action !== "hide" && data.action !== "dismiss")
  )
    return reply({ error: "INVALID_INPUT" }, 400);
  const record = await db
    .prepare(
      "SELECT id,kind,target,revision,reason,created_at FROM moderation_reports WHERE id=? AND outcome='open'",
    )
    .bind(data.id)
    .first<Report>();
  if (!record) return reply({ error: "NOT_FOUND" }, 404);
  let outcome = "dismissed";
  if (data.action === "hide") {
    let action: D1PreparedStatement;
    if (record.kind === "wall") {
      const location = record.target.match(wallTarget);
      if (!location) return reply({ error: "INVALID_INPUT" }, 400);
      const week = location[1],
        slot = Number(location[2]);
      const tile = await db
        .prepare("SELECT drawing FROM wall_tiles WHERE week=? AND slot=?")
        .bind(week, slot)
        .first<{ drawing: string }>();
      if (!tile || (await drawingRevision(tile.drawing)) !== record.revision) {
        await db
          .prepare(
            "UPDATE moderation_reports SET outcome='changed' WHERE kind=? AND target=? AND revision=? AND outcome='open'",
          )
          .bind(record.kind, record.target, record.revision)
          .run();
        return reply({ outcome: "changed" });
      }
      action = db
        .prepare("DELETE FROM wall_tiles WHERE week=? AND slot=? AND drawing=?")
        .bind(week, slot, tile.drawing);
    } else {
      action = db
        .prepare(
          record.kind === "project"
            ? "UPDATE projects SET status='blocked',visibility='private',version=version+1,updated_at=? WHERE id=? AND version=? AND status='published'"
            : "UPDATE service_offers SET active=0,moderation_hidden=1,version=version+1,updated_at=? WHERE id=? AND version=? AND active=1",
        )
        .bind(new Date().toISOString(), record.target, Number(record.revision));
    }
    const [result] = await db.batch([
      action,
      db
        .prepare(
          "UPDATE moderation_reports SET outcome=CASE WHEN changes()>0 THEN 'hidden' ELSE 'changed' END WHERE kind=? AND target=? AND revision=? AND outcome='open'",
        )
        .bind(record.kind, record.target, record.revision),
    ]);
    outcome = result.meta.changes ? "hidden" : "changed";
  } else {
    await db
      .prepare(
        "UPDATE moderation_reports SET outcome='dismissed' WHERE id=? AND outcome='open'",
      )
      .bind(record.id)
      .run();
  }
  return reply({ outcome });
}
