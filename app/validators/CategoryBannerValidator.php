<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class CategoryBannerValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('title', true, 100);
        $this->integer('categoryId', false);
        $this->boolean('isWide', false);
        $this->boolean('isActive', true);
    }
}
