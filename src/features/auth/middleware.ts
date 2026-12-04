
import type {
  APIContext,
  MiddlewareNext
} from 'astro';

import { SESSION_COOKIE, getSessionUser } from './session';

export async function authMiddleware(
  context: APIContext,
  next: MiddlewareNext
) {
  context.locals.user = null;

  const token = context.cookies.get(
    SESSION_COOKIE
  )?.value;

  if (token) {
    try {
      const user = await getSessionUser(token);

      context.locals.user = user;

      if (!user) {
        context.cookies.delete(SESSION_COOKIE, {
          path: '/'
        });
      }

    } catch (error) {
      console.error('Session validation error:', error);

      context.cookies.delete(SESSION_COOKIE, {
        path: '/'
      });
    }
  }

  return next();
}
