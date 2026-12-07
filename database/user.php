<?php

declare(strict_types=1);

/**
 * Cambia el nombre de usuario (y opcionalmente la contraseña) de un usuario del panel.
 *
 *   php database/user.php --email=tu@correo.com --username=nuevo [--password='Nueva contraseña']
 *   php database/user.php --list        → muestra los usuarios y su nombre de usuario
 */

use App\Repositories\UserRepository;
use App\Validators\AuthValidator;

if (PHP_SAPI !== 'cli') {
    exit('Solo desde la terminal.');
}

$container = require dirname(__DIR__) . '/bootstrap.php';
$pdo = $container->get(PDO::class);
$options = getopt('', ['email:', 'username:', 'password:', 'list']);

if (isset($options['list'])) {
    foreach ($pdo->query('SELECT username, email, name, is_active FROM users ORDER BY id') as $row) {
        printf("%-20s %-35s %s%s\n", $row['username'], $row['email'], $row['name'], $row['is_active'] ? '' : ' (inactivo)');
    }
    exit;
}

$users = $container->get(UserRepository::class);
$user = isset($options['email']) ? $users->findByEmail($options['email']) : null;
if ($user === null) {
    exit("No existe un usuario con ese correo. Usa --list para verlos.\n");
}

if (isset($options['username'])) {
    $username = strtolower(trim($options['username']));
    if (!preg_match(AuthValidator::USERNAME_PATTERN, $username)) {
        exit("Usuario inválido: 3 a 50 letras minúsculas, números, punto, guion o guion bajo.\n");
    }
    if ($users->usernameExists($username, $user->id())) {
        exit("Ese nombre de usuario ya lo tiene otra persona.\n");
    }
    $users->updateUsername($user->id(), $username);
    echo "Usuario cambiado a: {$username}\n";
}
if (isset($options['password'])) {
    if (strlen($options['password']) < 8) {
        exit("La contraseña debe tener al menos 8 caracteres.\n");
    }
    $users->updatePasswordHash($user->id(), password_hash($options['password'], PASSWORD_DEFAULT));
    echo "Contraseña actualizada.\n";
}
