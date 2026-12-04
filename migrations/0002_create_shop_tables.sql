/**
Tabla products
Contiene la información general del producto.
Campo	Función
id	Identificador
public_id	Identificador público
name	Nombre
slug	URL amigable
description	Descripción
subname	Texto complementario
price_cents	Precio en centavos
currency	Moneda
type	Tipo de producto
cover_key	Ruta interna del archivo de portada en R2
status	Borrador, publicado o archivado
stock	Existencias (opcional)
created_at	Fecha de creación
updated_at	Última modificación
*/

CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    public_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    subname TEXT,
    price_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'mxn',
    type TEXT NOT NULL DEFAULT 'physical',
    cover_key TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    stock INTEGER,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

/**
Tabla product_images
Aquí guardaremos las referencias a las fotografías alojadas en R2.
Campo	Función
id	Identificador
product_id	Producto relacionado
object_key	Ruta interna del archivo en R2
alt_text	Descripción accesible
position	Orden de visualización
is_cover	Imagen principal
created_at	Fecha de registro*/

CREATE TABLE product_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    object_key TEXT NOT NULL,
    alt_text TEXT,
    position INTEGER,
    is_cover BOOLEAN NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);


CREATE INDEX IF NOT EXISTS idx_products_status_updated ON products(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_images_product_position ON product_images(product_id, position, id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_images_object_key ON product_images(object_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_images_single_cover ON product_images(product_id) WHERE is_cover=1;
