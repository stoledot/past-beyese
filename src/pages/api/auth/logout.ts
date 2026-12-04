
import type { APIRoute } from 'astro';

import {
  destroySession
} from '../../../features/auth/session';

import {
  validateCsrf,
  destroyCsrfToken
} from '../../../features/auth/csrf';

export const prerender = false;

export const POST: APIRoute = async ({
  request,
  cookies
}) => {
  try {
    if (!validateCsrf(request, cookies)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Solicitud no autorizada'
        }),
        {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store'
          }
        }
      );
    }

    await destroySession(cookies);
    destroyCsrfToken(cookies);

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
    console.error('Logout error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: 'No se pudo cerrar la sesión'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        }
      }
    );
  }
};
