<?php

declare(strict_types=1);

namespace App\Models;

/**
 * Opciones del constructor de banners (columna hero_slides.design, JSON).
 * Solo se guardan las claves de SCHEMA: cualquier otra se descarta, y un valor fuera de lo permitido
 * vuelve a su valor por defecto. Con todo en su valor por defecto el banner se ve como el diseño original.
 */
final class HeroDesign
{
    /** Elementos del texto que se pueden reordenar */
    public const ELEMENTS = ['eyebrow', 'title', 'body', 'buttons'];

    /** clave → [tipo, …opciones, valor por defecto] */
    public const SCHEMA = [
        // Fondo
        'bgType'          => ['enum', ['theme', 'solid', 'gradient'], 'theme'],
        'bgColor2'        => ['color', null],
        'bgAngle'         => ['int', 0, 360, 110],
        'overlay'         => ['enum', ['flat', 'side', 'bottom', 'none'], 'flat'],
        'pattern'         => ['enum', ['none', 'dots', 'lines', 'grid', 'glow'], 'none'],
        // Acomodo
        'valign'          => ['enum', ['top', 'center', 'bottom'], 'center'],
        'textWidth'       => ['enum', ['narrow', 'normal', 'wide'], 'normal'],
        'order'           => ['order', self::ELEMENTS],
        // Tipografía
        'titleFont'       => ['enum', ['condensed', 'sans', 'anton', 'bebas', 'oswald', 'playfair'], 'condensed'],
        'titleCase'       => ['enum', ['upper', 'normal'], 'upper'],
        'titleScale'      => ['int', 60, 140, 100],
        'highlightStyle'  => ['enum', ['color', 'box', 'underline', 'outline'], 'color'],
        'highlightInline' => ['bool', false],
        'eyebrowStyle'    => ['enum', ['pill', 'line', 'plain'], 'pill'],
        'textShadow'      => ['bool', false],
        // Botones
        'buttonStyle'     => ['enum', ['solid', 'accent', 'outline', 'white'], 'solid'],
        'buttonShape'     => ['enum', ['square', 'round', 'pill'], 'square'],
        'secondaryLabel'  => ['text', 40],
        'secondaryUrl'    => ['link'],
        // Etiqueta (ej. "-20%", "NUEVO")
        'badgeText'       => ['text', 30],
        'badgeStyle'      => ['enum', ['circle', 'tag', 'ribbon'], 'circle'],
        // Imágenes de productos
        'mediaStyle'      => ['enum', ['fan', 'row', 'grid', 'single'], 'fan'],
        'mediaCards'      => ['enum', ['white', 'none', 'dark'], 'white'],
        'mediaSize'       => ['int', 60, 130, 100],
        // Animación de entrada
        'animation'       => ['enum', ['up', 'fade', 'zoom', 'left', 'none'], 'up'],
    ];

    /** Enlace permitido: una sección de la página (#tienda) o una dirección https:// (nunca javascript:, data:…). */
    public const LINK_PATTERN = '~^(#[A-Za-z0-9_-]*|https://[^\s"\'<>\\\\]+)$~';

    /**
     * @return array{0: array<string, mixed>, 1: array<string, string>} [opciones limpias, errores]
     */
    public static function sanitize(mixed $input): array
    {
        $input = is_array($input) ? $input : [];
        $clean = [];
        $errors = [];
        foreach (self::SCHEMA as $key => $rule) {
            $value = $input[$key] ?? null;
            $clean[$key] = match ($rule[0]) {
                'enum'  => in_array($value, $rule[1], true) ? $value : $rule[2],
                'color' => is_string($value) && preg_match('/^#[0-9a-fA-F]{6}$/', $value) ? strtolower($value) : null,
                'int'   => filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => $rule[1], 'max_range' => $rule[2]]]) !== false
                    ? (int) $value : $rule[3],
                'bool'  => $value === null ? $rule[1] : filter_var($value, FILTER_VALIDATE_BOOLEAN),
                'text'  => self::text($value, $rule[1]),
                'link'  => self::text($value, 255),
                'order' => self::order($value),
            };
            if ($rule[0] === 'link' && $clean[$key] !== null && preg_match(self::LINK_PATTERN, $clean[$key]) !== 1) {
                $errors[$key] = 'Usa una sección de la página (ej. #tienda) o una dirección que empiece con https://';
            }
        }
        if ($clean['secondaryLabel'] !== null && $clean['secondaryUrl'] === null) {
            $errors['secondaryUrl'] = 'Indica a dónde lleva el segundo botón.';
        }
        return [$clean, $errors];
    }

    private static function text(mixed $value, int $max): ?string
    {
        if (!is_string($value) && !is_numeric($value)) {
            return null;
        }
        $value = trim(preg_replace('/[\x00-\x1F\x7F]/u', '', (string) $value) ?? '');
        return $value === '' ? null : mb_substr($value, 0, $max);
    }

    /** Orden de los elementos: los conocidos, sin repetir; los que falten se agregan al final. */
    private static function order(mixed $value): array
    {
        $order = array_values(array_unique(array_filter(is_array($value) ? $value : [], static fn ($e) => in_array($e, self::ELEMENTS, true))));
        return [...$order, ...array_values(array_diff(self::ELEMENTS, $order))];
    }
}
