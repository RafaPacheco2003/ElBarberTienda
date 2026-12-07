<?php

declare(strict_types=1);

/**
 * Punto de entrada de la API: todas las peticiones a /api/* llegan aquí (ver public_html/.htaccess).
 * El código de la aplicación vive FUERA de public_html para que nadie pueda abrirlo desde el navegador.
 */

use App\Core\Config;
use App\Core\ExceptionHandler;
use App\Core\Migrator;
use App\Core\RateLimiter;
use App\Core\Request;
use App\Core\Router;
use App\Middlewares\AuthMiddleware;
use App\Middlewares\CsrfMiddleware;
use App\Middlewares\ThrottleMiddleware;

// Error antes de que exista el manejador normal (falta config.php, error fatal…):
// responde JSON con un mensaje claro y lo deja en storage/logs/app.log
$fail = static function (string $message, string $detail = ''): void {
    $root = dirname(__DIR__, 2);
    if (is_dir("{$root}/storage/logs")) {
        @file_put_contents("{$root}/storage/logs/app.log", sprintf("[%s] %s %s\n", date('c'), $message, $detail), FILE_APPEND);
    }
    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode(['message' => $message], JSON_UNESCAPED_UNICODE);
};

register_shutdown_function(static function () use ($fail): void {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        $fail('Error fatal del servidor. Revisa storage/logs/app.log.', "{$error['message']} @ {$error['file']}:{$error['line']}");
    }
});

try {
    $container = require dirname(__DIR__, 2) . '/bootstrap.php';
} catch (Throwable $e) {
    $fail('El servidor no está configurado: ' . $e->getMessage(), $e->getFile() . ':' . $e->getLine());
    return;
}

try {
    // Límite general por IP: 240 peticiones por minuto (una visita normal a la tienda hace ~12)
    $container->get(RateLimiter::class)->hit('api|' . RateLimiter::clientIp(), 240, 60);

    // Después de subir cambios: aplica solas las migraciones nuevas de database/migrations/
    // (solo toca la base de datos cuando esa carpeta cambió). Se apaga con 'auto_migrate' => false.
    if ($container->get(Config::class)->get('app.auto_migrate') !== false) {
        Migrator::autoRun(static fn () => $container->get(PDO::class), BASE_PATH . '/database/migrations', BASE_PATH . '/storage/migrations.state');
    }

    $router = new Router($container, [
        'auth'     => AuthMiddleware::class,
        'csrf'     => CsrfMiddleware::class,
        'throttle' => ThrottleMiddleware::class,
    ]);
    require BASE_PATH . '/routes/api.php';
    $response = $router->dispatch(Request::fromGlobals());
} catch (Throwable $e) {
    $response = $container->get(ExceptionHandler::class)->handle($e);
}

$response->send();
