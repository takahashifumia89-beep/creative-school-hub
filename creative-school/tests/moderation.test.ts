import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync } from "node:fs";
import { reportContent, reviewReports } from "../worker/moderation";

test("moderation hides only the reported revision and requires an administrator", async () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    sqlite.exec(`
      CREATE TABLE users(id TEXT PRIMARY KEY);
      CREATE TABLE profiles(user_id TEXT PRIMARY KEY,role TEXT);
      CREATE TABLE projects(id TEXT PRIMARY KEY,status TEXT,visibility TEXT,version INTEGER,updated_at TEXT);
      CREATE TABLE service_offers(id TEXT PRIMARY KEY,active INTEGER,version INTEGER,updated_at TEXT);
      INSERT INTO users VALUES ('reader'), ('admin');
      INSERT INTO profiles VALUES ('reader','learner'), ('admin','admin');
      INSERT INTO projects VALUES ('case','published','public',1,'now');
    `);
    sqlite.exec(
      readFileSync(
        new URL("../migrations/0008_moderation.sql", import.meta.url),
        "utf8",
      ),
    );
    function run(sql: string, args: SQLInputValue[]) {
      return {
        meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) },
      };
    }
    const prepared = (sql: string, args: SQLInputValue[]) => ({
      bind: (...values: SQLInputValue[]) => prepared(sql, values),
      first: async () => sqlite.prepare(sql).get(...args),
      all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      run: () => run(sql, args),
    });
    const db = {
      prepare: (sql: string) => prepared(sql, []),
      batch: async (statements: { run(): unknown }[]) =>
        statements.map((stmt) => stmt.run()),
    } as unknown as Parameters<typeof reviewReports>[0];
    const complaint = { kind: "project", target: "case", reason: "personal" };
    assert.equal((await reportContent(db, "reader", complaint)).status, 201);
    assert.equal((await reportContent(db, "reader", complaint)).status, 201);
    assert.equal((await reviewReports(db, "reader", "GET", {})).status, 403);
    const first = (await (
      await reviewReports(db, "admin", "GET", {})
    ).json()) as { id: string }[];
    assert.equal(first.length, 1);
    sqlite.exec("UPDATE projects SET version=2 WHERE id='case'");
    const stale = await (
      await reviewReports(db, "admin", "PATCH", {
        id: first[0].id,
        action: "hide",
      })
    ).json();
    assert.deepEqual(stale, { outcome: "changed" });
    assert.equal(
      sqlite.prepare("SELECT status FROM projects").get()?.status,
      "published",
    );
    await reportContent(db, "reader", complaint);
    const current = (await (
      await reviewReports(db, "admin", "GET", {})
    ).json()) as { id: string }[];
    const hidden = await (
      await reviewReports(db, "admin", "PATCH", {
        id: current[0].id,
        action: "hide",
      })
    ).json();
    assert.deepEqual(hidden, { outcome: "hidden" });
    assert.equal(
      sqlite.prepare("SELECT status FROM projects").get()?.status,
      "blocked",
    );
    assert.equal(
      sqlite
        .prepare(
          "SELECT COUNT(*) AS n FROM moderation_reports WHERE outcome='open'",
        )
        .get()?.n,
      0,
    );
  } finally {
    sqlite.close();
  }
});
