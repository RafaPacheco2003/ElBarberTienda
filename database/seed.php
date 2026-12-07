<?php

declare(strict_types=1);

/**
 * Llena la base de datos vacía con el catálogo y el contenido actuales, y crea el primer administrador.
 *
 *   php database/seed.php --admin-user=admin --admin-email=tu@correo.com --admin-password='Contraseña segura' [--admin-name='Tu nombre']
 *
 * Si no indicas contraseña se genera una aleatoria y se muestra al final.
 */

if (PHP_SAPI !== 'cli') {
    exit('Solo desde la terminal.');
}

$container = require dirname(__DIR__) . '/bootstrap.php';
require __DIR__ . '/seeders/AccessSeeder.php';
require __DIR__ . '/seeders/CatalogSeeder.php';
require __DIR__ . '/seeders/ContentSeeder.php';

$options = getopt('', ['admin-user:', 'admin-email:', 'admin-password:', 'admin-name:']);
$username = strtolower($options['admin-user'] ?? 'admin');
$email = $options['admin-email'] ?? 'admin@elbarber.local';
$password = $options['admin-password'] ?? bin2hex(random_bytes(8));
$name = $options['admin-name'] ?? 'Administrador';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    exit("Correo inválido o contraseña de menos de 8 caracteres.\n");
}
if (!preg_match(App\Validators\AuthValidator::USERNAME_PATTERN, $username)) {
    exit("Usuario inválido: 3 a 50 letras minúsculas, números, punto, guion o guion bajo.\n");
}

$pdo = $container->get(PDO::class);
if ((int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn() > 0) {
    exit("La base de datos ya tiene productos. Para empezar de cero: php database/migrate.php --fresh\n");
}

$read = static fn (string $file): array => json_decode((string) file_get_contents(__DIR__ . "/seeders/data/{$file}"), true, 512, JSON_THROW_ON_ERROR);

$pdo->beginTransaction();
try {
    $admin = (new AccessSeeder($pdo))->run($name, $username, $email, $password);
    $catalog = new CatalogSeeder($pdo);
    $catalog->run($read('catalog.json'));
    (new ContentSeeder($pdo, $catalog))->run($read('content.json'));
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}

foreach (['products', 'product_images', 'brands', 'categories', 'product_types', 'category_banners', 'hero_slides', 'announcements', 'client_photos', 'events'] as $table) {
    printf("%-18s %d\n", $table, $pdo->query("SELECT COUNT(*) FROM {$table}")->fetchColumn());
}
echo "\nAdministrador: usuario {$admin['username']} ({$admin['email']})\n";
if (!isset($options['admin-password'])) {
    echo "Contraseña generada: {$admin['password']}  (cámbiala después)\n";
}
