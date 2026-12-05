<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class ProductTypeValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('name', true, 100);
    }
}
