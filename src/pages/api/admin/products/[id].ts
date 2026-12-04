import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../../features/auth/permissions';
import { validateCsrf } from '../../../../features/auth/csrf';
import { getProduct } from '../../../../features/products/db';
import { deleteProduct, saveProduct } from '../../../../features/products/service';

export const prerender = false;

const json = (x: unknown, s = 200) =>
  new Response(JSON.stringify(x), {
    status: s,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });

export const GET: APIRoute = async (c) => {
  if (!c.locals.user) return json({ error: 'Inicia sesión' }, 401);

  const p = await getProduct(c.params.id!);
  if (!p || (p.status !== 'published' && c.locals.user.role !== 'admin')) {
    return json({ error: 'No encontrado' }, 404);
  }
  return json({ product: p });
};

export const PUT: APIRoute = async (c) => {
  const a = requireAdmin(c);
  if (a instanceof Response) return json({ error: 'Acceso prohibido' }, 403);
  if (!validateCsrf(c.request, c.cookies)) {
    return json({ error: 'Solicitud no autorizada' }, 403);
  }

  try {
    const p = await saveProduct(await c.request.json(), Number(c.params.id));
    return p ? json({ product: p }) : json({ error: 'No encontrado' }, 404);
  } catch (e) {
    return json(
      { error: e instanceof Error ? e.message : 'No se pudo guardar' },
      400,
    );
  }
};

export const DELETE: APIRoute = async (c) => {
  const a = requireAdmin(c);
  if (a instanceof Response) return json({ error: 'Acceso prohibido' }, 403);
  if (!validateCsrf(c.request, c.cookies)) {
    return json({ error: 'Solicitud no autorizada' }, 403);
  }

  await deleteProduct(Number(c.params.id));
  return json({ success: true });
};
