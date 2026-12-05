-- Catálogo: marcas, categorías (secciones), tipos, productos, sus marcas y fotos.

CREATE TABLE brands (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug            VARCHAR(100) NOT NULL,
    name            VARCHAR(100) NOT NULL,
    logo_url        VARCHAR(255) NULL,
    logo_needs_bg   TINYINT(1)   NOT NULL DEFAULT 0,
    show_in_marquee TINYINT(1)   NOT NULL DEFAULT 0,
    sort_order      INT          NOT NULL DEFAULT 0,
    is_active       TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT uq_brands_slug UNIQUE (slug),
    CONSTRAINT uq_brands_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- parent_id: las líneas de "Productos de aplicación" son hijas de esa categoría.
-- brand_id: cuando la categoría es la línea de una marca (Nish Man → Nishman).
CREATE TABLE categories (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    parent_id  BIGINT UNSIGNED NULL,
    brand_id   BIGINT UNSIGNED NULL,
    slug       VARCHAR(100) NOT NULL,
    name       VARCHAR(100) NOT NULL,
    sort_order INT          NOT NULL DEFAULT 0,
    is_active  TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT uq_categories_slug UNIQUE (slug),
    CONSTRAINT uq_categories_name UNIQUE (name),
    CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_categories_brand FOREIGN KEY (brand_id) REFERENCES brands (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_types (
    id   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT uq_product_types_slug UNIQUE (slug),
    CONSTRAINT uq_product_types_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- price NULL = "Consultar precio". compare_at_price = precio anterior tachado.
CREATE TABLE products (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id      BIGINT UNSIGNED NOT NULL,
    product_type_id  BIGINT UNSIGNED NULL,
    slug             VARCHAR(180)  NOT NULL,
    name             VARCHAR(180)  NOT NULL,
    description      TEXT          NULL,
    price            DECIMAL(10,2) NULL,
    compare_at_price DECIMAL(10,2) NULL,
    is_featured      TINYINT(1)    NOT NULL DEFAULT 0,
    is_active        TINYINT(1)    NOT NULL DEFAULT 1,
    sort_order       INT           NOT NULL DEFAULT 0,
    created_by       BIGINT UNSIGNED NULL,
    updated_by       BIGINT UNSIGNED NULL,
    created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_products_slug UNIQUE (slug),
    CONSTRAINT ck_products_price CHECK (price IS NULL OR price >= 0),
    CONSTRAINT ck_products_compare_at_price CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_products_type FOREIGN KEY (product_type_id) REFERENCES product_types (id) ON DELETE SET NULL,
    CONSTRAINT fk_products_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_products_updated_by FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL,
    INDEX ix_products_category_active (category_id, is_active),
    INDEX ix_products_sort (sort_order, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Un producto puede tener varias marcas ("StyleCraft / Old Scull"). sort_order 0 = la principal.
CREATE TABLE product_brands (
    product_id BIGINT UNSIGNED NOT NULL,
    brand_id   BIGINT UNSIGNED NOT NULL,
    sort_order INT             NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, brand_id),
    CONSTRAINT fk_product_brands_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT fk_product_brands_brand FOREIGN KEY (brand_id) REFERENCES brands (id) ON DELETE RESTRICT,
    INDEX ix_product_brands_brand (brand_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- La foto con menor sort_order es la principal.
CREATE TABLE product_images (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    url        VARCHAR(255) NOT NULL,
    alt        VARCHAR(255) NULL,
    sort_order INT          NOT NULL DEFAULT 0,
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    INDEX ix_product_images_product (product_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
