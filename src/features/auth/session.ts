
import { env } from 'cloudflare:workers';
import type { AstroCookies } from 'astro';
import type { SessionWithUser, AuthUser } from './types';

export const SESSION_COOKIE = 'session_id';

const SESSION_DURATION = 60 * 60 * 24 * 7;

function generateToken(): string {
  const bytes = crypto.getRandomValues(
    new Uint8Array(32)
  );

  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);

  const digest = await crypto.subtle.digest(
    'SHA-256',
    data
  );

  const bytes = new Uint8Array(digest);

  let binary = '';

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

export async function createSession(
  userId: number,
  cookies: AstroCookies,
  secure = true
): Promise<void> {
  const token = generateToken();
  const tokenHash = await hashToken(token);

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_DURATION;

  await env.DB.prepare(`
    INSERT INTO sessions (
      token,
      user_id,
      expires_at,
      created_at
    )
    VALUES (?, ?, ?, ?)
  `)
    .bind(tokenHash, userId, expiresAt, now)
    .run();

  cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION
  });
}

export async function getSessionUser(
  token: string
): Promise<AuthUser | null> {
  const tokenHash = await hashToken(token);

  const now = Math.floor(Date.now() / 1000);

  const session = await env.DB.prepare(`
    SELECT
      s.id AS session_id,
      s.user_id,
      s.expires_at,
      s.token AS session_token,
      u.name,
      u.email,
      u.role,
      u.status
    FROM sessions s
    INNER JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
      AND s.expires_at > ?
      AND u.status = 'active'
    LIMIT 1
  `)
    .bind(tokenHash, now)
    .first<SessionWithUser>();

  if (!session) return null;

  return {
    id: session.user_id,
    name: session.name,
    email: session.email,
    role: session.role,
    status: session.status
  };
}

export async function destroySession(
  cookies: AstroCookies
): Promise<void> {
  const token = cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    const tokenHash = await hashToken(token);

    await env.DB.prepare(`
      DELETE FROM sessions
      WHERE token = ?
    `)
      .bind(tokenHash)
      .run();
  }

  cookies.delete(SESSION_COOKIE, {
    path: '/'
  });
}


export async function getUserFromSession(
  context: any
): Promise<AuthUser | null> {
  const token = context.cookies.get('session_id')?.value;

  if (!token) return null;

  return getSessionUser(token);
}