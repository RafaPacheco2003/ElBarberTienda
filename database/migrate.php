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
use App\Core\Migrator;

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

$applied = (new Migrator($pdo))->run(__DIR__ . '/migrations', static fn (string $line) => print($line . "\n"));
echo $applied ? "Listo.\n" : "No hay migraciones pendientes.\n";
