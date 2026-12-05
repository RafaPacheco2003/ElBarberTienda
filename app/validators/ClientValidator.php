<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class ClientValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('caption', false, 255);
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);
    }
}
