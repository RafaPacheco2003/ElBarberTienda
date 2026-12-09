-- Usuario nuevo del panel: Deva (Administrador).
-- Solo se guarda el hash de la contraseña (no se puede leer). Al entrar, que la cambie en "Mi cuenta".
-- IGNORE: si el usuario o el correo ya existen, no se toca nada.
INSERT IGNORE INTO users (role_id, name, username, email, password_hash)
SELECT r.id, 'Deva', 'deva', 'deva@elbarber.local', '$2y$12$hBSMsuCArIcqpYYRmENB/OYjL7RB96YimOiPm0IdCaOIO2CkWa44O'
  FROM roles r WHERE r.slug = 'admin';
