
import { env } from 'cloudflare:workers';

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 15 * 60;

export async function checkLoginLimit(
  ip: string
): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);

  const result = await env.DB.prepare(`
    SELECT attempts, window_started_at
    FROM auth_rate_limits
    WHERE ip_hash = ?
  `)
    .bind(await hashIp(ip))
    .first<{
      attempts: number;
      window_started_at: number;
    }>();

  if (!result) return true;

  if (
    now - result.window_started_at >= WINDOW_SECONDS
  ) {
    return true;
  }

  return result.attempts < MAX_ATTEMPTS;
}

export async function recordLoginAttempt(
  ip: string
): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const ipHash = await hashIp(ip);

  await env.DB.prepare(`
    INSERT INTO auth_rate_limits (
      ip_hash,
      attempts,
      window_started_at
    )
    VALUES (?, 1, ?)
    ON CONFLICT(ip_hash) DO UPDATE SET
      attempts = CASE
        WHEN ? - window_started_at >= ?
        THEN 1
        ELSE attempts + 1
      END,
      window_started_at = CASE
        WHEN ? - window_started_at >= ?
        THEN ?
        ELSE window_started_at
      END
  `)
    .bind(
      ipHash,
      now,
      now,
      WINDOW_SECONDS,
      now,
      WINDOW_SECONDS,
      now
    )
    .run();
}

export async function clearLoginAttempts(
  ip: string
): Promise<void> {
  await env.DB.prepare(`
    DELETE FROM auth_rate_limits
    WHERE ip_hash = ?
  `)
    .bind(await hashIp(ip))
    .run();
}

async function hashIp(ip: string): Promise<string> {
  const key = env.AUTH_RATE_LIMIT_SECRET;

  if (!key) {
    throw new Error('AUTH_RATE_LIMIT_SECRET no configurado');
  }

  const data = new TextEncoder().encode(
    `${key}:${ip}`
  );

  const digest = await crypto.subtle.digest(
    'SHA-256',
    data
  );

  return Array.from(
    new Uint8Array(digest),
    byte => byte.toString(16).padStart(2, '0')
  ).join('');
}
