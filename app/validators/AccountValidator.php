<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

/** "Mi cuenta": nombre, usuario y (opcional) contraseña nueva. Siempre pide la contraseña actual. */
final class AccountValidator extends Validator
{
    /** Usuarios que los bots prueban primero: no se permiten. */
    private const RESERVED = ['admin', 'administrador', 'administrator', 'root', 'user', 'usuario', 'test', 'demo', 'elbarber', 'el.barber', 'barber'];
    public const MIN_PASSWORD = 10;

    protected function rules(): void
    {
        $this->string('name', true, 100);
        $this->string('username', true, 50);
        $this->string('currentPassword', true, 200);
        $this->string('newPassword', false, 200);

        $username = $this->value('username');
        if ($username !== null) {
            $username = mb_strtolower($username);
            if (preg_match(AuthValidator::USERNAME_PATTERN, $username) !== 1) {
                $this->fail('username', 'Solo letras minúsculas, números, punto, guion y guion bajo (3 a 50).');
            } elseif (in_array($username, self::RESERVED, true)) {
                $this->fail('username', 'Ese usuario es muy fácil de adivinar. Usa uno propio, ej. tu nombre.');
            } else {
                $this->set('username', $username);
            }
        }

        $password = $this->value('newPassword');
        if ($password !== null) {
            if (mb_strlen($password) < self::MIN_PASSWORD) {
                $this->fail('newPassword', 'Mínimo ' . self::MIN_PASSWORD . ' caracteres.');
            } elseif ($username !== null && str_contains(mb_strtolower($password), mb_strtolower($username))) {
                $this->fail('newPassword', 'No uses tu usuario dentro de la contraseña.');
            } elseif (count(array_unique(mb_str_split($password))) < 5) {
                $this->fail('newPassword', 'Muy fácil de adivinar: mezcla letras, números o símbolos distintos.');
            }
        }
    }
}
