import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../../features/auth/permissions';
import { validateCsrf } from '../../../../features/auth/csrf';
import { listProducts } from '../../../../features/products/db';
import { saveProduct } from '../../../../features/products/service';

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });

export const GET: APIRoute = async (c) => {
  if (!c.locals.user) return json({ error: 'Inicia sesión' }, 401);
  return json({ products: await listProducts(c.locals.user.role !== 'admin') });
};

export const POST: APIRoute = async (c) => {
  const auth = requireAdmin(c);
  if (auth instanceof Response) return json({ error: 'Acceso prohibido' }, 403);
  if (!validateCsrf(c.request, c.cookies)) {
    return json({ error: 'Solicitud no autorizada' }, 403);
  }

  try {
    return json({ product: await saveProduct(await c.request.json()) }, 201);
  } catch (e) {
    return json(
      { error: e instanceof Error ? e.message : 'No se pudo crear el producto' },
      400,
    );
  }
};
