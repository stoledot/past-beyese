
import type { APIRoute } from 'astro';

import {
  registerUser
} from '../../../features/auth/auth';

import {
  validateCsrf
} from '../../../features/auth/csrf';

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
      name: string;
      email: string;
      password: string;
    };

    if (
      !body ||
      typeof body.name !== 'string' ||
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      body.name.length > 100 ||
      body.email.length > 254 ||
      body.password.length > 1024
    ) {
      return json({
        success: false,
        error: 'Datos inválidos'
      }, 400);
    }

    const result = await registerUser({
      name: body.name,
      email: body.email,
      password: body.password
    });

    if (!result.success) {
      return json({
        success: false,
        error: result.error
      }, 400);
    }

    return json({
      success: true,
      message: 'Cuenta creada correctamente',
      user: result.user
    }, 201);

  } catch (error) {
    console.error('Register error:', error);

    return json({
      success: false,
      error: 'Error interno del servidor'
    }, 500);
  }
};
