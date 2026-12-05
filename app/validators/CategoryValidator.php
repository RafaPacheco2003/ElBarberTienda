<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class CategoryValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('name', true, 100);
        $this->integer('parentId', false);
        $this->boolean('useProductImage', true);
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);
    }
}
