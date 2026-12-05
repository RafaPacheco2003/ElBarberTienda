<?php

declare(strict_types=1);

use App\Core\Config;
use App\Core\Container;
use App\Core\Database;

define('BASE_PATH', __DIR__);

// Autocarga: App\Services\ProductService → app/services/ProductService.php
spl_autoload_register(static function (string $class): void {
    if (!str_starts_with($class, 'App\\')) {
        return;
    }
    $parts = explode('\\', substr($class, 4));
    $name = array_pop($parts);
    $dir = strtolower(implode('/', $parts));
    $file = BASE_PATH . '/app/' . ($dir !== '' ? $dir . '/' : '') . $name . '.php';
    if (is_file($file)) {
        require $file;
    }
});

$configFile = BASE_PATH . '/config/config.php';
if (!is_file($configFile)) {
    // Se muestra la ruta exacta para saber en qué carpeta del servidor crear el archivo
    throw new RuntimeException("Falta config/config.php. Créalo aquí: {$configFile}");
}

$config = new Config(require $configFile);

$container = new Container();
$container->instance(Config::class, $config);
$container->singleton(PDO::class, static fn () => Database::connect($config->get('db')));

return $container;
