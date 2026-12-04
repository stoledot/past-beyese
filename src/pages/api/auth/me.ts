
import type { APIRoute } from 'astro';

import {
  SESSION_COOKIE,
  getSessionUser
} from '../../../features/auth/session';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  try {
    const token = cookies.get(
      SESSION_COOKIE
    )?.value;

    if (!token) {
      return new Response(
        JSON.stringify({
          success: false,
          user: null
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store'
          }
        }
      );
    }

    const user = await getSessionUser(token);

    if (!user) {
      cookies.delete(SESSION_COOKIE, {
        path: '/'
      });

      return new Response(
        JSON.stringify({
          success: false,
          user: null
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store'
          }
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        user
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
    console.error('Me endpoint error:', error);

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
