<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class BrandValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('name', true, 100);
        $this->boolean('logoNeedsBg');
        $this->boolean('showInMarquee');
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);
    }
}
