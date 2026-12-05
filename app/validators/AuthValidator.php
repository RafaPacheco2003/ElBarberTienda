<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class AuthValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('email', true, 150);
        $this->string('password', true, 200);
        if ($this->value('email') !== null && !filter_var($this->value('email'), FILTER_VALIDATE_EMAIL)) {
            $this->fail('email', 'Correo inválido.');
        }
    }
}
