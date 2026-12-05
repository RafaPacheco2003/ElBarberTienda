<?php

declare(strict_types=1);

/**
 * Aplica los archivos de database/migrations/ que aún no se han ejecutado.
 *
 *   php database/migrate.php           → aplica las migraciones pendientes
 *   php database/migrate.php --fresh   → BORRA todas las tablas y vuelve a crearlas
 *                                        (solo permitido con app.debug = true)
 */

use App\Core\Config;

if (PHP_SAPI !== 'cli') {
    exit('Solo desde la terminal.');
}

$container = require dirname(__DIR__) . '/bootstrap.php';
$pdo = $container->get(PDO::class);

if (in_array('--fresh', $argv, true)) {
    if (!$container->get(Config::class)->get('app.debug')) {
        exit("--fresh solo se permite con app.debug = true en config/config.php.\n");
    }
    $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
    foreach ($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) as $table) {
        $pdo->exec("DROP TABLE `{$table}`");
        echo "Eliminada: {$table}\n";
    }
    $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
}

$pdo->exec('CREATE TABLE IF NOT EXISTS migrations (
    name       VARCHAR(255) NOT NULL PRIMARY KEY,
    applied_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

$applied = $pdo->query('SELECT name FROM migrations')->fetchAll(PDO::FETCH_COLUMN);
$files = glob(__DIR__ . '/migrations/*.sql');
sort($files);

$pending = 0;
foreach ($files as $file) {
    $name = basename($file);
    if (in_array($name, $applied, true)) {
        continue;
    }
    // Quita comentarios y separa por ";" al final de línea
    $sql = preg_replace('/^\s*--.*$/m', '', (string) file_get_contents($file));
    foreach (preg_split('/;\s*$/m', $sql) as $statement) {
        if (trim($statement) !== '') {
            $pdo->exec($statement);
        }
    }
    $pdo->prepare('INSERT INTO migrations (name) VALUES (?)')->execute([$name]);
    echo "Aplicada: {$name}\n";
    $pending++;
}

echo $pending ? "Listo.\n" : "No hay migraciones pendientes.\n";
