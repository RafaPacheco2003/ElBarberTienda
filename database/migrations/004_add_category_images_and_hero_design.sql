-- Imagen opcional de categoría y opciones de diseño del carrusel.
-- Solo AGREGA columnas (con valores por defecto = diseño actual), así no afecta al código ya publicado.

-- use_product_image = 1: si la categoría no tiene imagen propia, se usa la foto de su primer producto.
ALTER TABLE categories
    ADD COLUMN image_url VARCHAR(255) NULL AFTER name,
    ADD COLUMN use_product_image TINYINT(1) NOT NULL DEFAULT 1 AFTER image_url;

-- layout: posición del texto. title_size: tamaño del título.
-- background_dim: cuánto se oscurece la imagen de fondo (0-95 %). background_blur: desenfocarla.
-- *_color: colores propios en formato #rrggbb (NULL = colores del tema).
ALTER TABLE hero_slides
    ADD COLUMN layout VARCHAR(20) NOT NULL DEFAULT 'text-left' AFTER theme,
    ADD COLUMN title_size VARCHAR(10) NOT NULL DEFAULT 'lg' AFTER layout,
    ADD COLUMN background_color CHAR(7) NULL AFTER title_size,
    ADD COLUMN accent_color CHAR(7) NULL AFTER background_color,
    ADD COLUMN text_color CHAR(7) NULL AFTER accent_color,
    ADD COLUMN background_dim TINYINT UNSIGNED NOT NULL DEFAULT 65 AFTER text_color,
    ADD COLUMN background_blur TINYINT(1) NOT NULL DEFAULT 1 AFTER background_dim,
    ADD CONSTRAINT ck_hero_slides_layout CHECK (layout IN ('text-left', 'text-right', 'text-center')),
    ADD CONSTRAINT ck_hero_slides_title_size CHECK (title_size IN ('sm', 'md', 'lg')),
    ADD CONSTRAINT ck_hero_slides_dim CHECK (background_dim <= 95);
