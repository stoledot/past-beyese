
import type { APIRoute } from 'astro';

import { authenticateUser } from '../../../features/auth/auth';

import {
  createSession,
  destroySession
} from '../../../features/auth/session';

import {
  validateCsrf
} from '../../../features/auth/csrf';

import {
  checkLoginLimit,
  recordLoginAttempt,
  clearLoginAttempts
} from '../../../features/auth/rate-limit';

export const prerender = false;

const json = (
  data: unknown,
  status = 200
) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  }
});

export const POST: APIRoute = async ({
  request,
  cookies
}) => {
  try {
    if (!validateCsrf(request, cookies)) {
      return json({
        success: false,
        error: 'Solicitud no autorizada'
      }, 403);
    }

    const body = await request.json() as {
      email: string;
      password: string;
    };

    if (
      !body ||
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      body.email.length > 254 ||
      body.password.length > 1024
    ) {
      return json({
        success: false,
        error: 'Datos inválidos'
      }, 400);
    }

    const ip = request.headers.get(
      'CF-Connecting-IP'
    );

    if (!ip) {
      return json({
        success: false,
        error: 'No se pudo verificar la solicitud'
      }, 503);
    }

    const allowed = await checkLoginLimit(ip);

    if (!allowed) {
      return json({
        success: false,
        error: 'Demasiados intentos. Intenta más tarde.'
      }, 429);
    }

    const result = await authenticateUser({
      email: body.email,
      password: body.password
    });

    if (!result.success || !result.user) {
      await recordLoginAttempt(ip);

      return json({
        success: false,
        error: 'Correo o contraseña incorrectos'
      }, 401);
    }

    await clearLoginAttempts(ip);

    // Rotación: revoca la sesión anterior.
    await destroySession(cookies);

    const secure = new URL(request.url).protocol === 'https:';

    await createSession(
      result.user.id,
      cookies,
      secure
    );

    return json({
      success: true,
      user: result.user
    });

  } catch (error) {
    console.error('Login error:', error);

    return json({
      success: false,
      error: 'Error interno del servidor'
    }, 500);
  }
};
