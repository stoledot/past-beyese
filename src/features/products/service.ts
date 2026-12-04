import { env } from 'cloudflare:workers';
import type { ProductInput } from './types';
import { validateProduct } from './validation';
import { getProduct } from './db';

export async function saveProduct(raw: unknown, id?: number) {
  const p: ProductInput = validateProduct(raw);
  const now = Math.floor(Date.now() / 1000);

  const duplicate = await env.DB.prepare(
    'SELECT id FROM products WHERE slug=? AND id<>?',
  )
    .bind(p.slug, id ?? -1)
    .first();
  if (duplicate) throw new Error('Ya existe un producto con ese slug');

  if (id) {
    await env.DB.prepare(
      'UPDATE products SET name=?,slug=?,description=?,subname=?,price_cents=?,currency=?,type=?,status=?,stock=?,updated_at=? WHERE id=?',
    )
      .bind(
        p.name,
        p.slug,
        p.description,
        p.subname,
        p.price_cents,
        p.currency,
        p.type,
        p.status,
        p.stock,
        now,
        id,
      )
      .run();
    return getProduct(id);
  }

  const publicId = crypto.randomUUID();
  const result = await env.DB.prepare(
    'INSERT INTO products(public_id,name,slug,description,subname,price_cents,currency,type,status,stock) VALUES(?,?,?,?,?,?,?,?,?,?)',
  )
    .bind(
      publicId,
      p.name,
      p.slug,
      p.description,
      p.subname,
      p.price_cents,
      p.currency,
      p.type,
      p.status,
      p.stock,
    )
    .run();
  return getProduct(Number(result.meta.last_row_id));
}

export async function deleteProduct(id: number) {
  const imgs = await env.DB.prepare(
    'SELECT object_key FROM product_images WHERE product_id=?',
  )
    .bind(id)
    .all<{ object_key: string }>();
  await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();
  await Promise.all(imgs.results.map((x) => env.PRODUCT_IMAGES.delete(x.object_key)));
}
