<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class ThemeValidator extends Validator
{
    /** nombre en la API → columna */
    public const COLORS = [
        'accent' => 'accent', 'accentDark' => 'accent_dark', 'dark' => 'dark', 'ink' => 'ink',
        'background' => 'background', 'soft' => 'soft', 'muted' => 'muted', 'line' => 'line',
    ];

    protected function rules(): void
    {
        $this->string('name', true, 60);
        foreach (array_keys(self::COLORS) as $color) {
            $this->hexColor($color);
            if ($this->value($color) === null && !$this->hasError($color)) {
                $this->fail($color, 'Elige un color.');
            }
        }
    }
}
