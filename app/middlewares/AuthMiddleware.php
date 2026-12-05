<?php

declare(strict_types=1);

namespace App\Middlewares;

use App\Core\Request;
use App\Exceptions\UnauthorizedException;
use App\Services\AuthService;

/**
 * 'auth'                  → exige sesión iniciada.
 * 'auth:products.create'  → exige sesión y ese permiso.
 */
final class AuthMiddleware
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function handle(Request $request, ?string $permission): void
    {
        $user = $this->auth->currentUser() ?? throw new UnauthorizedException();

        if ($permission !== null && !in_array($permission, $user['permissions'], true)) {
            throw UnauthorizedException::forbidden();
        }
        $request->setUser($user);
    }
}
