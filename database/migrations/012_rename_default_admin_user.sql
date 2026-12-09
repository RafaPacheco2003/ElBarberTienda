-- El usuario "admin" es lo primero que prueba cualquiera que intenta entrar al panel.
-- La cuenta la usa Miguel Lazo: se cambia el usuario a "miguel.lazo" (la contraseña NO cambia).
-- IGNORE: si "miguel.lazo" ya existiera, no se toca nada (no falla la migración).
UPDATE IGNORE users SET username = 'miguel.lazo', name = 'Miguel Lazo' WHERE username = 'admin';
