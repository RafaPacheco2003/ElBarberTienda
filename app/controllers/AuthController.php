<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;

final class AuthController
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    /** GET /api/auth/csrf — token para el formulario de inicio de sesión. */
    public function csrf(Request $request): Response
    {
        return Response::json(['csrfToken' => $this->auth->csrfToken()]);
    }

    public function login(Request $request): Response
    {
        $user = $this->auth->login($request->all());
        return Response::json(['user' => $user, 'csrfToken' => $this->auth->csrfToken()]);
    }

    public function logout(Request $request): Response
    {
        $this->auth->logout();
        return Response::noContent();
    }

    public function me(Request $request): Response
    {
        return Response::json(['user' => $request->user(), 'csrfToken' => $this->auth->csrfToken()]);
    }
}
