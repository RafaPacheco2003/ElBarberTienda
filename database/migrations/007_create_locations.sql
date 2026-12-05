-- Ubicaciones de la tienda (mapa de Google Maps). Solo agrega: no cambia nada existente.
-- map_embed_url: el "src" del código para insertar de Google Maps (Compartir → Insertar un mapa).
CREATE TABLE locations (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    address       VARCHAR(255)  NULL,
    map_embed_url VARCHAR(1000) NOT NULL,
    sort_order    INT           NOT NULL DEFAULT 0,
    is_active     TINYINT(1)    NOT NULL DEFAULT 1,
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO locations (name, address, map_embed_url, sort_order) VALUES (
    'El Barber Distribuidora',
    'Mérida, Yucatán',
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.263772024601!2d-89.569172!3d21.0221293!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8f567774cff15f87%3A0x5ad79e9ed74e2ac9!2sEl%20barber!5e0!3m2!1ses-419!2smx!4v1796449779761!5m2!1ses-419!2smx',
    0
);

INSERT INTO permissions (slug, name, module) VALUES ('locations.manage', 'Administrar ubicaciones', 'contenido');
INSERT INTO role_permissions (role_id, permission_id)
    SELECT r.id, p.id FROM roles r, permissions p WHERE r.slug = 'admin' AND p.slug = 'locations.manage';
