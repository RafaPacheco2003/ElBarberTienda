-- Nish Man, Elegance, Level 3, 4 X 4, Tok, One Religion y Otras marcas eran MARCAS usadas como categorías.
-- Sus productos pasan a "Productos de aplicación" (cada producto conserva su marca en product_brands,
-- así que en la tienda se filtran con "Marca") y esas subcategorías se eliminan.
-- Aplicar DESPUÉS de publicar el código nuevo (la tienda nueva funciona con y sin subcategorías).

UPDATE products p
  JOIN categories c ON c.id = p.category_id
  JOIN categories parent ON parent.id = c.parent_id
   SET p.category_id = parent.id
 WHERE parent.slug = 'productos-de-aplicacion';

UPDATE hero_slides h
  JOIN categories c ON c.id = h.cta_category_id
  JOIN categories parent ON parent.id = c.parent_id
   SET h.cta_category_id = parent.id
 WHERE parent.slug = 'productos-de-aplicacion';

DELETE b FROM category_banners b
  JOIN categories c ON c.id = b.category_id
  JOIN categories parent ON parent.id = c.parent_id
 WHERE parent.slug = 'productos-de-aplicacion';

DELETE c FROM categories c
  JOIN categories parent ON parent.id = c.parent_id
 WHERE parent.slug = 'productos-de-aplicacion';
