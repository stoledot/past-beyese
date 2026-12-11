import { env } from 'cloudflare:workers';
import type { Product, ProductImage } from './types';



export async function listProducts(publishedOnly = false): Promise<Product[]> {
  const q = publishedOnly ? " WHERE status='published'" : '';
  return (
    await env.DB.prepare(
      `SELECT * FROM products${q} ORDER BY updated_at DESC`,
    ).all<Product>()
  ).results;
}

export async function getProduct(id: number | string): Promise<Product | null> {
  const p = await env.DB.prepare(
    'SELECT * FROM products WHERE id=? OR public_id=? OR slug=? LIMIT 1',
  )
    .bind(id, id, id)
    .first<Product>();
  if (!p) return null;

  p.images = (
    await env.DB.prepare(
      'SELECT * FROM product_images WHERE product_id=? ORDER BY position,id',
    )
      .bind(p.id)
      .all<ProductImage>()
  ).results ?? [];

  p.cover_key = p.images.find(i => i.is_cover)?.object_key ?? null;

  return p;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const p = await getProduct(slug);
  return p?.status === 'published' ? p : null;
}

