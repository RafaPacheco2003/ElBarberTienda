<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class ProductValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('name', true, 180);
        $this->string('description', false, 5000);
        $this->integer('categoryId', true);
        $this->string('type', false, 100);
        $this->idList('brandIds');
        $this->number('price', false);
        $this->number('compareAtPrice', false);
        $this->boolean('isFeatured');
        $this->boolean('isActive', true);

        $price = $this->value('price');
        $before = $this->value('compareAtPrice');
        if ($before !== null && ($price === null || $before <= $price)) {
            $this->fail('compareAtPrice', 'El precio anterior debe ser mayor que el precio actual.');
        }
    }
}
