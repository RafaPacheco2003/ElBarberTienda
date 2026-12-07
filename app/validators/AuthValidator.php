<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

/** Inicio de sesión: nombre de usuario + contraseña. */
final class AuthValidator extends Validator
{
    /** Letras minúsculas, números, punto, guion y guion bajo (3 a 50). */
    public const USERNAME_PATTERN = '/^[a-z0-9._-]{3,50}$/';

    protected function rules(): void
    {
        $this->string('username', true, 50);
        $this->string('password', true, 200);
        if ($this->value('username') !== null) {
            $username = mb_strtolower($this->value('username'));
            preg_match(self::USERNAME_PATTERN, $username) === 1
                ? $this->set('username', $username)
                : $this->fail('username', 'Usuario inválido: solo letras, números, punto, guion y guion bajo.');
        }
    }
}
