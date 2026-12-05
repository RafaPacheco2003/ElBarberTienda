<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Session;
use App\Exceptions\UnauthorizedException;
use App\Repositories\UserRepository;
use App\Validators\AuthValidator;

final class AuthService
{
    private const USER_KEY = 'user_id';
    private const CSRF_KEY = 'csrf_token';
    // Hash de una contraseña aleatoria: se usa cuando el correo no existe
    private const DUMMY_HASH = '$2y$12$8nEXpiEyySFq.eWab1Enae8Y8fS5CPBruzMdnhm5IMFE91Zkqz5V6';

    private ?array $current = null;

    public function __construct(
        private readonly UserRepository $users,
        private readonly Session $session,
        private readonly AuthValidator $validator
    ) {
    }

    /** @return array usuario con sus permisos */
    public function login(array $input): array
    {
        $data = $this->validator->validate($input);
        $user = $this->users->findByEmail($data['email']);

        // Se verifica siempre una contraseña para que la respuesta tarde lo mismo exista o no el correo
        $hash = $user?->passwordHash() ?? self::DUMMY_HASH;
        if (!password_verify($data['password'], $hash) || $user === null || !$user->isActive()) {
            throw new UnauthorizedException('Correo o contraseña incorrectos.');
        }
        if (password_needs_rehash($user->passwordHash(), PASSWORD_DEFAULT)) {
            $this->users->updatePasswordHash($user->id(), password_hash($data['password'], PASSWORD_DEFAULT));
        }

        $this->session->regenerate();
        $this->session->set(self::USER_KEY, $user->id());
        $this->session->set(self::CSRF_KEY, bin2hex(random_bytes(32)));
        $this->users->touchLastLogin($user->id());

        return $this->currentUser();
    }

    public function logout(): void
    {
        $this->session->destroy();
        $this->current = null;
    }

    /** Usuario de la sesión con sus permisos, o null si no hay sesión válida. */
    public function currentUser(): ?array
    {
        if ($this->current !== null) {
            return $this->current;
        }
        $id = $this->session->get(self::USER_KEY);
        $user = $id !== null ? $this->users->findById((int) $id) : null;
        if ($user === null || !$user->isActive()) {
            return null;
        }
        return $this->current = $user->toArray() + ['permissions' => $this->users->permissionSlugs($user->id())];
    }

    public function csrfToken(): string
    {
        $token = $this->session->get(self::CSRF_KEY);
        if ($token === null) {
            $token = bin2hex(random_bytes(32));
            $this->session->set(self::CSRF_KEY, $token);
        }
        return $token;
    }

    public function isValidCsrfToken(?string $token): bool
    {
        $expected = $this->session->get(self::CSRF_KEY);
        return is_string($expected) && is_string($token) && hash_equals($expected, $token);
    }
}
