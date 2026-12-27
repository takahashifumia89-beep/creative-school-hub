import test from "node:test";
import assert from "node:assert/strict";
import {
  clearFailedSignIn,
  failedSignInCooldown,
  failedSignInCooldownSeconds,
  failedSignInKey,
  failedSignInLimit,
  failedSignInWindow,
  recordFailedSignIn,
  type AuthRateLimitDatabase,
  type AuthRateLimitStatement,
} from "../worker/auth-protection";

function rateLimitDatabase(): AuthRateLimitDatabase {
  const rows = new Map<string, { count: number; expires: number }>();
  return {
    prepare(query: string) {
      let values: unknown[] = [];
      const statement: AuthRateLimitStatement = {
        bind(...bound) {
          values = bound;
          return statement;
        },
        async first<T>() {
          const key = String(values[0]);
          if (query.startsWith("SELECT"))
            return (rows.get(key) ?? null) as T | null;
          const count = (rows.get(key)?.count ?? 0) + 1;
          rows.set(key, { count, expires: Number(values[1]) });
          return { count } as T;
        },
        async run() {
          rows.delete(String(values[0]));
          return {};
        },
      };
      return statement;
    },
  };
}

test("failed sign-ins trigger a bounded cooldown after the configured threshold", () => {
  const now = 1_800_000_000_000;
  const { expires } = failedSignInWindow(now);
  assert.equal(
    failedSignInCooldownSeconds(failedSignInLimit - 1, expires, now),
    0,
  );
  assert.equal(
    failedSignInCooldownSeconds(failedSignInLimit, expires, now),
    Math.ceil((expires - now) / 1000),
  );
  assert.equal(failedSignInCooldownSeconds(20, expires, expires), 0);
});

test("repeated failures cooldown one email across IPs and a successful login clears it", async () => {
  const db = rateLimitDatabase();
  const now = 1_800_000_000_000;
  const { expires } = failedSignInWindow(now);

  for (let attempt = 1; attempt < failedSignInLimit; attempt++)
    assert.equal(await recordFailedSignIn(db, "user@example.test", now), 0);

  assert.equal(
    await recordFailedSignIn(db, "user@example.test", now),
    Math.ceil((expires - now) / 1000),
  );
  assert.ok(await failedSignInCooldown(db, "user@example.test", now));
  assert.equal(await failedSignInCooldown(db, "other@example.test", now), 0);

  await clearFailedSignIn(db, "user@example.test", now);
  assert.equal(await failedSignInCooldown(db, "user@example.test", now), 0);
});

test("failed sign-in counters use opaque keys separated by account and time window", async () => {
  const first = failedSignInWindow(1_800_000_000_000);
  const next = failedSignInWindow(first.expires);
  const key = await failedSignInKey("user@example.test", first.slot);
  assert.equal(key, await failedSignInKey("user@example.test", first.slot));
  assert.notEqual(key, await failedSignInKey("other@example.test", first.slot));
  assert.notEqual(key, await failedSignInKey("user@example.test", next.slot));
  assert.doesNotMatch(key, /user@example\.test/);
});
