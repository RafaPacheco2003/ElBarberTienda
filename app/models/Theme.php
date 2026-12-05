<?php

declare(strict_types=1);

namespace App\Models;

/** Tema de colores de la tienda. Cada color es una variable CSS de la tienda. */
final class Theme
{
    /** columna → variable CSS de assets/css/styles.css */
    public const COLORS = [
        'accent'      => '--red',
        'accent_dark' => '--red-d',
        'dark'        => '--dark',
        'ink'         => '--ink',
        'background'  => '--bg',
        'soft'        => '--soft',
        'muted'       => '--mute',
        'line'        => '--line',
    ];

    /** @param array<string, string> $colors columna → #rrggbb */
    public function __construct(
        private readonly int $id,
        private readonly string $name,
        private readonly bool $isDefault,
        private readonly array $colors
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self((int) $row['id'], $row['name'], (bool) $row['is_default'], array_intersect_key($row, self::COLORS));
    }

    public function id(): int
    {
        return $this->id;
    }

    public function isDefault(): bool
    {
        return $this->isDefault;
    }

    /** @return array<string, string> variable CSS → color (lo que aplica la tienda) */
    public function cssVariables(): array
    {
        $vars = [];
        foreach (self::COLORS as $column => $variable) {
            $vars[$variable] = $this->colors[$column];
        }
        return $vars;
    }

    public function toArray(): array
    {
        $colors = [];
        foreach (self::COLORS as $column => $_) {
            $colors[lcfirst(str_replace('_', '', ucwords($column, '_')))] = $this->colors[$column];
        }
        return ['id' => $this->id, 'name' => $this->name, 'isDefault' => $this->isDefault, 'colors' => $colors];
    }
}
