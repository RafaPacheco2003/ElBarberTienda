<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

final class HeroValidator extends Validator
{
    public const TYPES = ['video', 'products', 'event'];
    public const THEMES = ['default', 'red'];

    protected function rules(): void
    {
        $this->in('type', self::TYPES, 'products');
        $this->string('eyebrow', false, 150);
        $this->string('title', true, 150);
        $this->string('titleHighlight', false, 150);
        $this->string('body', false, 1000);
        $this->string('videoUrl', false, 255);
        $this->string('ctaLabel', false, 50);
        $this->string('ctaUrl', false, 255);
        $this->integer('ctaCategoryId', false);
        $this->boolean('showWhatsappButton');
        $this->in('theme', self::THEMES, 'default');
        $this->integer('eventId', false);
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);

        if ($this->value('type') === 'video' && $this->value('videoUrl') === null) {
            $this->fail('videoUrl', 'Un banner de video necesita la ruta del video.');
        }
        if ($this->value('type') === 'event' && $this->value('eventId') === null) {
            $this->fail('eventId', 'Un banner de evento necesita el evento.');
        }
    }
}
