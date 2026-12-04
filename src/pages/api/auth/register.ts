
import type { APIRoute } from 'astro';

import { registerUser } from '../../../features/auth/auth';
import { assertSameOrigin } from '../../../features/auth/permissions';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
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

    const body = await request.json();

    const name = body?.name;
    const email = body?.email;
    const password = body?.password;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      name.length > 100 ||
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

    const result = await registerUser({
      name,
      email,
      password
    });

    if (!result.success) {
      return new Response(
        JSON.stringify({
          success: false,
          error: result.error
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Cuenta creada correctamente',
        user: result.user
      }),
      {
        status: 201,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        }
      }
    );

  } catch (error) {
    console.error('Register endpoint error:', error);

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
