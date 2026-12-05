<?php

declare(strict_types=1);

/**
 * Punto de entrada de la API: todas las peticiones a /api/* llegan aquí (ver public_html/.htaccess).
 * El código de la aplicación vive FUERA de public_html para que nadie pueda abrirlo desde el navegador.
 */

use App\Core\ExceptionHandler;
use App\Core\Request;
use App\Core\Router;
use App\Middlewares\AuthMiddleware;
use App\Middlewares\CsrfMiddleware;

$container = require dirname(__DIR__, 2) . '/bootstrap.php';

try {
    $router = new Router($container, ['auth' => AuthMiddleware::class, 'csrf' => CsrfMiddleware::class]);
    require BASE_PATH . '/routes/api.php';
    $response = $router->dispatch(Request::fromGlobals());
} catch (Throwable $e) {
    $response = $container->get(ExceptionHandler::class)->handle($e);
}

$response->send();
