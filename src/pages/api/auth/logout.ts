
import type { APIRoute } from 'astro';

import { destroySession } from '../../../features/auth/session';
import { assertSameOrigin } from '../../../features/auth/permissions';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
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

    await destroySession(cookies);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Sesión cerrada correctamente'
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
    console.error('Logout endpoint error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: 'No se pudo cerrar la sesión'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};
