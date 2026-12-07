<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;
use App\Models\HeroDesign;

final class HeroValidator extends Validator
{
    public const TYPES = ['video', 'products', 'event'];
    public const THEMES = ['default', 'red'];
    public const LAYOUTS = ['text-left', 'text-right', 'text-center'];
    public const TITLE_SIZES = ['sm', 'md', 'lg'];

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
        $this->in('layout', self::LAYOUTS, 'text-left');
        $this->in('titleSize', self::TITLE_SIZES, 'lg');
        $this->hexColor('backgroundColor');
        $this->hexColor('accentColor');
        $this->hexColor('textColor');
        $this->intRange('backgroundDim', 0, 95, 65);
        $this->boolean('backgroundBlur', true);
        $this->integer('eventId', false);
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);

        // Opciones del constructor (lista blanca: lo desconocido se descarta)
        [$design, $errors] = HeroDesign::sanitize($this->raw('design'));
        foreach ($errors as $key => $message) {
            $this->fail("design.{$key}", $message);
        }
        $this->set('design', $design);

        // Enlaces que terminan dentro de href/src: nunca "javascript:" ni otros esquemas
        if ($this->value('ctaUrl') !== null && preg_match(HeroDesign::LINK_PATTERN, $this->value('ctaUrl')) !== 1) {
            $this->fail('ctaUrl', 'Usa una sección de la página (ej. #tienda) o una dirección que empiece con https://');
        }
        if ($this->value('videoUrl') !== null && preg_match('~^(uploads/[A-Za-z0-9_./-]+\.(mp4|webm)|https://[^\s"\'<>]+)$~', $this->value('videoUrl')) !== 1) {
            $this->fail('videoUrl', 'La ruta del video debe ser un archivo .mp4 o .webm de uploads/ o una dirección https://');
        }
        if ($this->value('type') === 'video' && $this->value('videoUrl') === null) {
            $this->fail('videoUrl', 'Un banner de video necesita la ruta del video.');
        }
        if ($this->value('type') === 'event' && $this->value('eventId') === null) {
            $this->fail('eventId', 'Un banner de evento necesita el evento.');
        }
    }
}
