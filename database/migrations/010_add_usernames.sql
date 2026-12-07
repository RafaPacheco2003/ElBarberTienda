-- Inicio de sesión con nombre de usuario (en lugar del correo).
-- A cada usuario existente se le asigna como usuario lo que va ANTES de la "@" de su correo
-- (ej. juan.perez@gmail.com → juan.perez). Si dos quedan iguales, al segundo se le agrega su id.
-- Para cambiarlo después: php database/user.php --email=tu@correo.com --username=nuevo

ALTER TABLE users ADD COLUMN username VARCHAR(50) NULL AFTER name;

UPDATE users SET username = LEFT(REGEXP_REPLACE(LOWER(SUBSTRING_INDEX(email, '@', 1)), '[^a-z0-9._-]', ''), 40);
UPDATE users SET username = CONCAT('usuario', id) WHERE username IS NULL OR CHAR_LENGTH(username) < 3;

-- Repetidos: GROUP BY obliga a MySQL a materializar la subconsulta (si no, no deja actualizar la misma tabla)
UPDATE users u
  JOIN (SELECT u1.id FROM users u1 JOIN users u2 ON u2.username = u1.username AND u2.id < u1.id GROUP BY u1.id) d ON d.id = u.id
   SET u.username = CONCAT(u.username, u.id);

ALTER TABLE users
    MODIFY username VARCHAR(50) NOT NULL,
    ADD CONSTRAINT uq_users_username UNIQUE (username);
