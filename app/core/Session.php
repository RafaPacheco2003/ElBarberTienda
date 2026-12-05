<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Sesión PHP del panel de administración.
 * Solo se inicia cuando se necesita, así los visitantes de la tienda no reciben cookie.
 */
final class Session
{
    private const NAME = 'elbarber_admin';

    public function get(string $key): mixed
    {
        if (!$this->exists()) {
            return null;
        }
        $this->start();
        return $_SESSION[$key] ?? null;
    }

    public function set(string $key, mixed $value): void
    {
        $this->start();
        $_SESSION[$key] = $value;
    }

    /** Nuevo id de sesión (evita fijación de sesión al iniciar sesión). */
    public function regenerate(): void
    {
        $this->start();
        session_regenerate_id(true);
    }

    public function destroy(): void
    {
        if (!$this->exists()) {
            return;
        }
        $this->start();
        $_SESSION = [];
        setcookie(self::NAME, '', ['expires' => time() - 3600, 'path' => '/']);
        session_destroy();
    }

    private function exists(): bool
    {
        return session_status() === PHP_SESSION_ACTIVE || isset($_COOKIE[self::NAME]);
    }

    private function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        session_name(self::NAME);
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'secure'   => ($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off',
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}
