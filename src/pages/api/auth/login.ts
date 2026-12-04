
import type { APIRoute } from 'astro';

import { authenticateUser } from '../../../features/auth/auth';
import { createSession } from '../../../features/auth/session';
import { assertSameOrigin } from '../../../features/auth/permissions';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    // Protección básica contra solicitudes de otro origen
    if (!assertSameOrigin(request)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Solicitud no autorizada'
        }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const body = await request.json();

    const email = body?.email;
    const password = body?.password;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      email.length > 254 ||
      password.length > 1024
    ) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Datos inválidos'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const result = await authenticateUser({
      email,
      password
    });

    if (!result.success || !result.user) {
      return new Response(
        JSON.stringify({
          success: false,
          error: result.error
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const secure = new URL(request.url).protocol === 'https:';

    await createSession(
      result.user.id,
      cookies,
      secure
    );

    return new Response(
      JSON.stringify({
        success: true,
        user: result.user
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        }
      }
    );

  } catch (error) {
    console.error('Login endpoint error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: 'Error interno del servidor'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};
