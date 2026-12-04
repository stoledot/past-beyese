# Catálogo de productos con D1 y R2

Este paquete contiene únicamente archivos nuevos o modificados respecto al ZIP original. Copia las carpetas `src/` y `migrations/` sobre la raíz del proyecto, conservando su estructura.

## Configuración

1. El `wrangler.jsonc` original ya define D1 como `DB` y R2 como `PRODUCT_IMAGES`; crea el bucket R2 si todavía no existe y verifica que el nombre configurado coincida.
2. Ejecuta la migración nueva con `npx wrangler d1 migrations apply past-beyese-dev --local`. Para cada entorno remoto, utiliza el nombre/binding de D1 de ese entorno, por ejemplo `npx wrangler d1 migrations apply past-beyese-prod --remote --env production`.
3. Genera/actualiza los tipos Cloudflare con `npm run generate-types` (equivale a `wrangler types`). Las páginas y API acceden a los bindings con `import { env } from 'cloudflare:workers'`, el API actual del adaptador Cloudflare.
4. Las imágenes se sirven por `/api/products/images/...` desde Astro. El código usa directamente `env` de `cloudflare:workers` y el binding `PRODUCT_IMAGES`.
5. Inicia sesión con una cuenta que tenga el rol `admin`. El panel exige la sesión existente y usa el token CSRF y la comprobación de origen del proyecto.
6. Abre `/admin/productos`, crea un producto, sube imágenes y marca su portada. Solo los productos con estado **Publicado** aparecen en `/tienda`.

## Alcance

Administra nombre, slug, descripción, precio en centavos (capturado en MXN), inventario opcional, estado e imágenes múltiples. Las imágenes aceptadas son JPEG, PNG, WebP y AVIF de hasta 8 MB cada una. No incluye carrito, pagos ni envíos. La migración original `0002_create_shop_tables.sql` ya crea las tablas `products` y `product_images`; la nueva `0003` añade índices sin recrear esas tablas.

## Nota de integración

La página original `src/pages/admin/productos.astro` se reemplazó por el listado conectado a D1. La página de catálogo existente `/catalogo` conserva su contenido; el catálogo de productos gestionados en D1 está en `/tienda`.
