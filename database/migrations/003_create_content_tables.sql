-- Contenido de la página: ajustes, anuncios, banners, carrusel, clientes y eventos.

CREATE TABLE site_settings (
    `key`      VARCHAR(50) NOT NULL PRIMARY KEY,
    value      TEXT        NOT NULL,
    updated_by BIGINT UNSIGNED NULL,
    updated_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_site_settings_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE announcements (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    text       VARCHAR(200) NOT NULL,
    sort_order INT          NOT NULL DEFAULT 0,
    is_active  TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- "Compra por categoría". category_id NULL = todos los productos.
CREATE TABLE category_banners (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT UNSIGNED NULL,
    title       VARCHAR(100) NOT NULL,
    image_url   VARCHAR(255) NOT NULL,
    is_wide     TINYINT(1)   NOT NULL DEFAULT 0,
    sort_order  INT          NOT NULL DEFAULT 0,
    is_active   TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT fk_category_banners_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE venues (
    id      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name    VARCHAR(150) NOT NULL,
    city    VARCHAR(100) NOT NULL,
    address VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE events (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    venue_id         BIGINT UNSIGNED NULL,
    title            VARCHAR(150) NOT NULL,
    subtitle         VARCHAR(150) NULL,
    poster_url       VARCHAR(255) NULL,
    starts_at        DATETIME     NULL,
    ends_at          DATETIME     NULL,
    whatsapp_message VARCHAR(255) NULL,
    is_active        TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT fk_events_venue FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE participants (
    id       BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(150) NOT NULL,
    brand_id BIGINT UNSIGNED NULL,
    CONSTRAINT uq_participants_name UNIQUE (name),
    CONSTRAINT fk_participants_brand FOREIGN KEY (brand_id) REFERENCES brands (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- kind: guest_barber = barbero invitado · sponsor = "Con el respaldo de"
CREATE TABLE event_participants (
    event_id       BIGINT UNSIGNED NOT NULL,
    participant_id BIGINT UNSIGNED NOT NULL,
    kind           VARCHAR(20)     NOT NULL,
    sort_order     INT             NOT NULL DEFAULT 0,
    PRIMARY KEY (event_id, participant_id, kind),
    CONSTRAINT ck_event_participants_kind CHECK (kind IN ('guest_barber', 'sponsor')),
    CONSTRAINT fk_event_participants_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE CASCADE,
    CONSTRAINT fk_event_participants_participant FOREIGN KEY (participant_id) REFERENCES participants (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Carrusel de la portada. type: video | products | event.
-- cta_category_id: categoría que abre el botón (NULL con cta_url '#tienda' = todos).
CREATE TABLE hero_slides (
    id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    type                 VARCHAR(20)  NOT NULL,
    eyebrow              VARCHAR(150) NULL,
    title                VARCHAR(150) NOT NULL,
    title_highlight      VARCHAR(150) NULL,
    body                 TEXT         NULL,
    background_url       VARCHAR(255) NULL,
    video_url            VARCHAR(255) NULL,
    cta_label            VARCHAR(50)  NULL,
    cta_url              VARCHAR(255) NULL,
    cta_category_id      BIGINT UNSIGNED NULL,
    show_whatsapp_button TINYINT(1)   NOT NULL DEFAULT 0,
    theme                VARCHAR(20)  NOT NULL DEFAULT 'default',
    event_id             BIGINT UNSIGNED NULL,
    sort_order           INT          NOT NULL DEFAULT 0,
    is_active            TINYINT(1)   NOT NULL DEFAULT 1,
    CONSTRAINT ck_hero_slides_type CHECK (type IN ('video', 'products', 'event')),
    CONSTRAINT ck_hero_slides_theme CHECK (theme IN ('default', 'red')),
    CONSTRAINT ck_hero_slides_video CHECK (type <> 'video' OR video_url IS NOT NULL),
    CONSTRAINT ck_hero_slides_event CHECK (type <> 'event' OR event_id IS NOT NULL),
    CONSTRAINT fk_hero_slides_category FOREIGN KEY (cta_category_id) REFERENCES categories (id) ON DELETE SET NULL,
    CONSTRAINT fk_hero_slides_event FOREIGN KEY (event_id) REFERENCES events (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hero_slide_images (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hero_slide_id BIGINT UNSIGNED NOT NULL,
    url           VARCHAR(255) NOT NULL,
    alt           VARCHAR(255) NULL,
    sort_order    INT          NOT NULL DEFAULT 0,
    CONSTRAINT fk_hero_slide_images_slide FOREIGN KEY (hero_slide_id) REFERENCES hero_slides (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE client_photos (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    image_url  VARCHAR(255) NOT NULL,
    caption    VARCHAR(255) NULL,
    sort_order INT          NOT NULL DEFAULT 0,
    is_active  TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
