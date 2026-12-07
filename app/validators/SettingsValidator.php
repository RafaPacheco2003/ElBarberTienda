<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class SettingsValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('whatsappNumber', true, 20);
        $this->string('whatsappMessage', true, 300);
        $this->string('cartTemplate', true, 2000);
        $this->boolean('cartShowPrices', false);
        $this->boolean('adminUseTheme', true);

        $number = preg_replace('/\D+/', '', (string) $this->value('whatsappNumber'));
        if ($this->value('whatsappNumber') !== null && !preg_match('/^\d{11,15}$/', $number)) {
            $this->fail('whatsappNumber', 'Escribe el número con código de país, por ejemplo 52 999 123 4567.');
        }
        if ($this->value('cartTemplate') !== null && !str_contains($this->value('cartTemplate'), '{productos}')) {
            $this->fail('cartTemplate', 'El mensaje debe incluir {productos} para que se vea el pedido.');
        }
    }
}
