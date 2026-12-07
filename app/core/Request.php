<?php

declare(strict_types=1);

namespace App\Core;

/** Datos de la petición HTTP: método, ruta, parámetros, cuerpo JSON y archivos. */
final class Request
{
    private array $routeParams = [];
    private ?array $user = null;

    public function __construct(
        private readonly string $method,
        private readonly string $path,
        private readonly array $query,
        private readonly array $body,
        private readonly array $files,
        private readonly array $headers
    ) {
    }

    public static function fromGlobals(): self
    {
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        // Acepta el sitio en la raíz o en una subcarpeta: todo desde "/api"
        $apiStart = strpos($uri, '/api');
        $path = rtrim($apiStart === false ? $uri : substr($uri, $apiStart), '/') ?: '/';

        $isJson = str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json');
        $body = $isJson ? json_decode((string) file_get_contents('php://input'), true) : $_POST;

        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $headers[strtolower(str_replace('_', '-', substr($key, 5)))] = $value;
            }
        }

        return new self(
            strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET'),
            $path,
            $_GET,
            is_array($body) ? $body : [],
            $_FILES,
            $headers
        );
    }

    public function method(): string
    {
        return $this->method;
    }

    public function path(): string
    {
        return $this->path;
    }

    /** Parámetro de la dirección (?clave=valor). Solo texto: "?x[]=1" se ignora. */
    public function query(string $key, mixed $default = null): mixed
    {
        $value = $this->query[$key] ?? null;
        return is_string($value) ? $value : $default;
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $default;
    }

    public function all(): array
    {
        return $this->body;
    }

    /** Un solo archivo subido ("image[]" con varios archivos se ignora). */
    public function file(string $key): ?array
    {
        $file = $this->files[$key] ?? null;
        if (!is_array($file) || !is_string($file['tmp_name'] ?? null)) {
            return null;
        }
        return ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE ? $file : null;
    }

    public function header(string $name): ?string
    {
        return $this->headers[strtolower($name)] ?? null;
    }

    public function setRouteParams(array $params): void
    {
        $this->routeParams = $params;
    }

    public function param(string $name): ?string
    {
        return $this->routeParams[$name] ?? null;
    }

    public function intParam(string $name): int
    {
        return (int) $this->param($name);
    }

    public function setUser(array $user): void
    {
        $this->user = $user;
    }

    /** Usuario autenticado (lo pone AuthMiddleware). */
    public function user(): ?array
    {
        return $this->user;
    }
}
