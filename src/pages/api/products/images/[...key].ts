import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async (c) => {
  const key = c.params.key;
  if (!key || !key.startsWith('products/')) {
    return new Response('No encontrado', { status: 404 });
  }

  const object = await env.PRODUCT_IMAGES.get(key);
  if (!object) return new Response('No encontrado', { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('ETag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(object.body, { headers });
};
