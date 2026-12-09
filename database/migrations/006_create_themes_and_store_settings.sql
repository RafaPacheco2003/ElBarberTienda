-- Temas de colores de la tienda y ajustes editables desde el panel (WhatsApp, mensaje del carrito, logo).
-- Solo agrega: no cambia nada de lo que ya existe.

-- Cada color corresponde a una variable CSS de la tienda (assets/css/styles.css → :root).
-- is_default = 1: el tema original; no se puede editar ni eliminar.
CREATE TABLE themes (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(60) NOT NULL,
    is_default  TINYINT(1)  NOT NULL DEFAULT 0,
    accent      CHAR(7)     NOT NULL,
    accent_dark CHAR(7)     NOT NULL,
    dark        CHAR(7)     NOT NULL,
    ink         CHAR(7)     NOT NULL,
    background  CHAR(7)     NOT NULL,
    soft        CHAR(7)     NOT NULL,
    muted       CHAR(7)     NOT NULL,
    line        CHAR(7)     NOT NULL,
    created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_themes_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO themes (name, is_default, accent, accent_dark, dark, ink, background, soft, muted, line)
VALUES ('Original El Barber', 1, '#d01f2a', '#a8141e', '#0b0b0b', '#111111', '#ffffff', '#f4f4f4', '#6f6f6f', '#e4e4e4');

-- Ajustes nuevos (los valores son los que la tienda usaba escritos en el código)
INSERT INTO site_settings (`key`, value) SELECT 'active_theme_id', id FROM themes WHERE is_default = 1;
INSERT INTO site_settings (`key`, value) VALUES
    ('wa_message', 'Hola, quiero informes de sus productos.'),
    ('wa_cart_template', 'Hola, Distribuidora El Barber 👋\nVi estos productos en su página web y quiero consultar disponibilidad.\n\n*Cliente:* {nombre}\n\n*Productos* ({articulos})\n{productos}\n\n*Total: {total}*\n{por_confirmar}\n\n¡Gracias!'),
    ('logo_url', 'assets/images/logo/logo.png');

-- Permiso para la sección Configuración (solo administradores)
INSERT INTO permissions (slug, name, module) VALUES ('settings.manage', 'Configuración de la tienda', 'sistema');
INSERT INTO role_permissions (role_id, permission_id)
    SELECT r.id, p.id FROM roles r, permissions p WHERE r.slug = 'admin' AND p.slug = 'settings.manage';
