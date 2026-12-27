const failedSignInWindowMs = 15 * 60 * 1000;
export const failedSignInLimit = 5;

export interface AuthRateLimitStatement {
  bind(...values: unknown[]): AuthRateLimitStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface AuthRateLimitDatabase {
  prepare(query: string): AuthRateLimitStatement;
}

export function failedSignInWindow(now: number) {
  const slot = Math.floor(now / failedSignInWindowMs);
  return { slot, expires: (slot + 1) * failedSignInWindowMs };
}

export async function failedSignInKey(email: string, slot: number) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`signin-failure:${email}:${slot}`),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function failureKey(email: string, now: number) {
  const { slot, expires } = failedSignInWindow(now);
  return { key: await failedSignInKey(email, slot), expires };
}

export function failedSignInCooldownSeconds(
  count: number,
  expires: number,
  now: number,
) {
  if (count < failedSignInLimit || expires <= now) return 0;
  return Math.ceil((expires - now) / 1000);
}

export async function failedSignInCooldown(
  db: AuthRateLimitDatabase,
  email: string,
  now = Date.now(),
) {
  const { key } = await failureKey(email, now);
  const failure = await db
    .prepare("SELECT count,expires FROM rate_limits WHERE key=?")
    .bind(key)
    .first<{ count: number; expires: number }>();
  return failedSignInCooldownSeconds(
    failure?.count ?? 0,
    failure?.expires ?? 0,
    now,
  );
}

export async function recordFailedSignIn(
  db: AuthRateLimitDatabase,
  email: string,
  now = Date.now(),
) {
  const { key, expires } = await failureKey(email, now);
  const failure = await db
    .prepare(
      "INSERT INTO rate_limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=rate_limits.count+1,expires=excluded.expires RETURNING count",
    )
    .bind(key, expires)
    .first<{ count: number }>();
  if (!failure) throw new Error("Failed to record authentication failure");
  return failedSignInCooldownSeconds(failure.count, expires, now);
}

export async function clearFailedSignIn(
  db: AuthRateLimitDatabase,
  email: string,
  now = Date.now(),
) {
  const { key } = await failureKey(email, now);
  await db.prepare("DELETE FROM rate_limits WHERE key=?").bind(key).run();
}
