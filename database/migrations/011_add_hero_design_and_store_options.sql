-- Constructor de banners de la portada y nuevas opciones de la tienda. Solo AGREGA: no cambia nada de lo que ya existe.

-- design: opciones del constructor en JSON (fondo degradado, tipografía, botones, acomodo de imágenes,
-- animación, etiqueta, orden de los elementos…). NULL = diseño original.
ALTER TABLE hero_slides ADD COLUMN design TEXT NULL AFTER background_blur;

-- wa_cart_show_prices: 1 = el mensaje del carrito incluye precios y total; 0 = solo productos y cantidades.
-- admin_use_theme:     1 = el panel de administración también usa los colores del tema activo.
INSERT INTO site_settings (`key`, value) VALUES ('wa_cart_show_prices', '0'), ('admin_use_theme', '1')
    ON DUPLICATE KEY UPDATE value = value;
