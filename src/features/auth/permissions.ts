
import type { APIContext } from 'astro';
import type { AuthUser } from './types';

export function getCurrentUser(
  context: APIContext
): AuthUser | null {
  return context.locals.user ?? null;
}

export function requireAuth(
  context: APIContext
): AuthUser | Response {
  const user = getCurrentUser(context);

  if (!user) {
    return context.redirect('/auth/login');
  }

  return user;
}

export function requireAdmin(
  context: APIContext
): AuthUser | Response {
  const user = getCurrentUser(context);

  if (!user) {
    return context.redirect('/auth/login');
  }

  if (user.role !== 'admin') {
    return new Response('Acceso prohibido', {
      status: 403
    });
  }

  return user;
}

export function assertSameOrigin(
  request: Request
): boolean {
  const origin = request.headers.get('Origin');

  if (!origin) return false;

  try {
    return new URL(origin).origin ===
      new URL(request.url).origin;
  } catch {
    return false;
  }
}
