<?php

declare(strict_types=1);

namespace App\Middlewares;

use App\Core\Request;
use App\Exceptions\UnauthorizedException;
use App\Services\AuthService;

/** Las peticiones que modifican datos deben traer el encabezado X-CSRF-Token de la sesión. */
final class CsrfMiddleware
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function handle(Request $request, ?string $argument): void
    {
        if (!$this->auth->isValidCsrfToken($request->header('X-CSRF-Token'))) {
            throw new UnauthorizedException('La sesión expiró. Recarga la página.', 419);
        }
    }
}
