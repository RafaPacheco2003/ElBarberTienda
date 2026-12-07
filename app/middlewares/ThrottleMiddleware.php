<?php

declare(strict_types=1);

namespace App\Middlewares;

use App\Core\RateLimiter;
use App\Core\Request;

/**
 * Límite de peticiones por IP para un grupo de rutas: 'throttle:write', 'throttle:upload'…
 * (el límite general de toda la API se aplica en api/index.php).
 */
final class ThrottleMiddleware
{
    /** grupo → [peticiones, segundos] */
    private const LIMITS = [
        'write'  => [60, 60],   // cambios desde el panel
        'upload' => [30, 60],   // subida de imágenes
        'auth'   => [20, 60],   // pedir token / iniciar sesión (además del límite por usuario)
    ];

    public function __construct(private readonly RateLimiter $limiter)
    {
    }

    public function handle(Request $request, ?string $argument): void
    {
        $group = $argument ?? 'write';
        [$max, $window] = self::LIMITS[$group] ?? self::LIMITS['write'];
        $this->limiter->hit("{$group}|" . RateLimiter::clientIp(), $max, $window);
    }
}
