<?php

declare(strict_types=1);

namespace App\Core;

use App\Exceptions\NotFoundException;

/**
 * Asocia "MÉTODO /ruta/{id}" con [Controlador::class, 'método'].
 * Los middlewares se indican como texto: 'auth', 'auth:products.create', 'csrf'.
 */
final class Router
{
    private array $routes = [];

    /** @param array<string, class-string> $middlewareMap nombre corto → clase */
    public function __construct(
        private readonly Container $container,
        private readonly array $middlewareMap
    ) {
    }

    public function get(string $path, array $handler, array $middleware = []): void
    {
        $this->add('GET', $path, $handler, $middleware);
    }

    public function post(string $path, array $handler, array $middleware = []): void
    {
        $this->add('POST', $path, $handler, $middleware);
    }

    public function put(string $path, array $handler, array $middleware = []): void
    {
        $this->add('PUT', $path, $handler, $middleware);
    }

    public function delete(string $path, array $handler, array $middleware = []): void
    {
        $this->add('DELETE', $path, $handler, $middleware);
    }

    public function dispatch(Request $request): Response
    {
        foreach ($this->routes as $route) {
            if ($route['method'] !== $request->method() || !preg_match($route['pattern'], $request->path(), $match)) {
                continue;
            }
            $request->setRouteParams(array_filter($match, 'is_string', ARRAY_FILTER_USE_KEY));
            $this->runMiddleware($route['middleware'], $request);

            [$class, $method] = $route['handler'];
            return $this->container->get($class)->$method($request);
        }
        throw new NotFoundException('Ruta no encontrada.');
    }

    private function add(string $method, string $path, array $handler, array $middleware): void
    {
        $pattern = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>\d+)', rtrim($path, '/')) . '$#';
        $this->routes[] = compact('method', 'pattern', 'handler', 'middleware');
    }

    private function runMiddleware(array $middleware, Request $request): void
    {
        foreach ($middleware as $spec) {
            [$name, $argument] = array_pad(explode(':', $spec, 2), 2, null);
            $class = $this->middlewareMap[$name] ?? throw new \RuntimeException("Middleware desconocido: {$name}");
            $this->container->get($class)->handle($request, $argument);
        }
    }
}
