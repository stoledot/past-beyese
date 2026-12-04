
import type { AstroCookies } from 'astro';

export const CSRF_COOKIE = 'csrf_token';
export const CSRF_HEADER = 'X-CSRF-Token';

function generateToken(): string {
  const bytes = crypto.getRandomValues(
    new Uint8Array(32)
  );

  return Array.from(
    bytes,
    byte => byte.toString(16).padStart(2, '0')
  ).join('');
}

export function createCsrfToken(
  cookies: AstroCookies,
  secure = true
): string {
  const token = generateToken();

  cookies.set(CSRF_COOKIE, token, {
    httpOnly: false,
    secure,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24
  });

  return token;
}

export function validateCsrf(
  request: Request,
  cookies: AstroCookies
): boolean {
  const origin = request.headers.get('Origin');

  if (!origin) return false;

  try {
    const requestOrigin = new URL(request.url).origin;

    if (new URL(origin).origin !== requestOrigin) {
      return false;
    }
  } catch {
    return false;
  }

  const cookieToken = cookies.get(CSRF_COOKIE)?.value;
  const headerToken = request.headers.get(CSRF_HEADER);

  if (!cookieToken || !headerToken) {
    return false;
  }

  if (
    !/^[a-f0-9]{64}$/.test(cookieToken) ||
    !/^[a-f0-9]{64}$/.test(headerToken)
  ) {
    return false;
  }

  let difference = 0;

  for (let i = 0; i < 64; i++) {
    difference |=
      cookieToken.charCodeAt(i) ^
      headerToken.charCodeAt(i);
  }

  return difference === 0;
}

export function destroyCsrfToken(
  cookies: AstroCookies
): void {
  cookies.delete(CSRF_COOKIE, {
    path: '/'
  });
}
