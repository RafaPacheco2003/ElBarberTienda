-- Las categorías ya no guardan "línea de marca": la sangría del menú sale de parent_id.
-- (Separada de la 004 para aplicarla DESPUÉS de publicar el código nuevo.)
ALTER TABLE categories DROP FOREIGN KEY fk_categories_brand;
ALTER TABLE categories DROP COLUMN brand_id;
