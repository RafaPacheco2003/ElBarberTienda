<?php

declare(strict_types=1);

namespace App\Models;

/** Un banner del carrusel de la portada. */
final class Hero
{
    /** @param array<int, array{id: int, url: string, alt: ?string}> $images */
    public function __construct(
        private readonly array $attributes,
        private readonly array $images
    ) {
    }

    public static function fromRow(array $row, array $images): self
    {
        return new self([
            'id'                 => (int) $row['id'],
            'type'               => $row['type'],
            'eyebrow'            => $row['eyebrow'],
            'title'              => $row['title'],
            'titleHighlight'     => $row['title_highlight'],
            'body'               => $row['body'],
            'backgroundUrl'      => $row['background_url'],
            'videoUrl'           => $row['video_url'],
            'ctaLabel'           => $row['cta_label'],
            'ctaUrl'             => $row['cta_url'],
            'ctaCategoryId'      => $row['cta_category_id'] !== null ? (int) $row['cta_category_id'] : null,
            'showWhatsappButton' => (bool) $row['show_whatsapp_button'],
            'theme'              => $row['theme'],
            'layout'             => $row['layout'],
            'titleSize'          => $row['title_size'],
            'backgroundColor'    => $row['background_color'],
            'accentColor'        => $row['accent_color'],
            'textColor'          => $row['text_color'],
            'backgroundDim'      => (int) $row['background_dim'],
            'backgroundBlur'     => (bool) $row['background_blur'],
            'design'             => self::design($row['design'] ?? null),
            'eventId'            => $row['event_id'] !== null ? (int) $row['event_id'] : null,
            'sortOrder'          => (int) $row['sort_order'],
            'isActive'           => (bool) $row['is_active'],
        ], $images);
    }

    /** Opciones del constructor, siempre completas (las que falten toman su valor por defecto). */
    private static function design(?string $json): array
    {
        $decoded = $json !== null ? json_decode($json, true) : null;
        return HeroDesign::sanitize(is_array($decoded) ? $decoded : [])[0];
    }

    public function backgroundUrl(): ?string
    {
        return $this->attributes['backgroundUrl'];
    }

    public function imageUrls(): array
    {
        return array_column($this->images, 'url');
    }

    public function toArray(): array
    {
        return $this->attributes + ['images' => $this->images];
    }
}
