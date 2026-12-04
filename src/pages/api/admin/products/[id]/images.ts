import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../../../features/auth/permissions';
import { validateCsrf } from '../../../../../features/auth/csrf';
import { addImages, manageImage } from '../../../../../features/products/images';

export const prerender = false;

const json = (x: unknown, s = 200) =>
  new Response(JSON.stringify(x), {
    status: s,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });

export const POST: APIRoute = async (c) => {
  const a = requireAdmin(c);
  if (a instanceof Response) return json({ error: 'Acceso prohibido' }, 403);
  if (!validateCsrf(c.request, c.cookies)) {
    return json({ error: 'Solicitud no autorizada' }, 403);
  }

  try {
    const data = await c.request.formData();
    const files = data.getAll('images').filter((f): f is File => f instanceof File);
    await addImages(Number(c.params.id), files);
    return json({ success: true });
  } catch (e) {
    return json(
      { error: e instanceof Error ? e.message : 'No se pudieron guardar las imágenes' },
      400,
    );
  }
};

export const PATCH: APIRoute = async (c) => {
  const a = requireAdmin(c);
  if (a instanceof Response) return json({ error: 'Acceso prohibido' }, 403);
  if (!validateCsrf(c.request, c.cookies)) {
    return json({ error: 'Solicitud no autorizada' }, 403);
  }

  try {
    const b = (await c.request.json()) as {
      imageId: number;
      action: 'delete' | 'cover' | 'move';
      position?: number;
    };
    await manageImage(Number(c.params.id), b.imageId, b.action, b.position);
    return json({ success: true });
  } catch (e) {
    return json(
      { error: e instanceof Error ? e.message : 'No se pudo actualizar' },
      400,
    );
  }
};
