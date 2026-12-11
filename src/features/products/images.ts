import { env } from 'cloudflare:workers';
import type { ProductImage } from './types';

const MAX = 20 * 1024 * 1024;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export function imageUrl(key: string) {
  return `/api/products/images/${key.split('/').map(encodeURIComponent).join('/')}`;
}

export async function addImages(productId: number, files: File[]) {
  if (!files.length || files.length > 10) {
    throw new Error('Selecciona entre 1 y 10 imágenes');
  }

  const exists = await env.DB.prepare('SELECT id FROM products WHERE id=?')
    .bind(productId)
    .first();
  if (!exists) throw new Error('Producto no encontrado');

  for (const file of files) {
    if (file.size > MAX || !TYPES.has(file.type)) {
      throw new Error('Usa imágenes JPEG, PNG, WebP o AVIF de hasta 8 MB');
    }

    const key = `products/${productId}/${crypto.randomUUID()}`;
    await env.PRODUCT_IMAGES.put(key, await file.arrayBuffer(), {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });

    try {
      const pos = await env.DB.prepare(
        'SELECT COALESCE(MAX(position),-1)+1 n FROM product_images WHERE product_id=?',
      )
        .bind(productId)
        .first<{ n: number }>();
      await env.DB.prepare(
        'INSERT INTO product_images(product_id,object_key,alt_text,position,is_cover) VALUES(?,?,?,?,?)',
      )
        .bind(
          productId,
          key,
          file.name.replace(/\.[^.]+$/, ''),
          pos?.n ?? 0,
          pos?.n === 0 ? 1 : 0,
        )
        .run();

      if (pos?.n === 0) {
        await env.DB.prepare(
          'UPDATE products SET cover_key=?,updated_at=unixepoch() WHERE id=?',
        )
          .bind(key, productId)
          .run();
      }
    } catch (e) {
      await env.PRODUCT_IMAGES.delete(key);
      throw e;
    }
  }
}

export async function manageImage(
  productId: number,
  imageId: number,
  action: 'delete' | 'cover' | 'move',
  position?: number,
) {
  const img = await env.DB.prepare(
    'SELECT * FROM product_images WHERE id=? AND product_id=?',
  )
    .bind(imageId, productId)
    .first<ProductImage>();
  if (!img) throw new Error('Imagen no encontrada');

  if (action === 'delete') {
    await env.DB.prepare('DELETE FROM product_images WHERE id=?')
      .bind(imageId)
      .run();
    await env.PRODUCT_IMAGES.delete(img.object_key);

    const cover = await env.DB.prepare(
      'SELECT * FROM product_images WHERE product_id=? ORDER BY position,id LIMIT 1',
    )
      .bind(productId)
      .first<ProductImage>();
    if (cover) {
      await env.DB.prepare(
        'UPDATE product_images SET is_cover=CASE WHEN id=? THEN 1 ELSE 0 END WHERE product_id=?',
      )
        .bind(cover.id, productId)
        .run();
    }
    await env.DB.prepare(
      'UPDATE products SET cover_key=?,updated_at=unixepoch() WHERE id=?',
    )
      .bind(cover?.object_key ?? null, productId)
      .run();
    return;
  }

  if (action === 'cover') {
    await env.DB.batch([
      env.DB.prepare('UPDATE product_images SET is_cover=0 WHERE product_id=?').bind(productId),
      env.DB.prepare('UPDATE product_images SET is_cover=1 WHERE id=? AND product_id=?').bind(
        imageId,
        productId,
      ),
      env.DB.prepare('UPDATE products SET cover_key=?,updated_at=unixepoch() WHERE id=?').bind(
        img.object_key,
        productId,
      ),
    ]);
    return;
  }

  if (!Number.isInteger(position) || position! < 0) {
    throw new Error('Orden inválido');
  }
  await env.DB.prepare(
    'UPDATE product_images SET position=? WHERE id=? AND product_id=?',
  )
    .bind(position, imageId, productId)
    .run();
}
