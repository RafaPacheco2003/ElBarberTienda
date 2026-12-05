<?php

declare(strict_types=1);

namespace App\Core;

/** Acceso de solo lectura a config/config.php con notación de puntos: get('app.debug'). */
final class Config
{
    public function __construct(private readonly array $values)
    {
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $value = $this->values;
        foreach (explode('.', $key) as $segment) {
            if (!is_array($value) || !array_key_exists($segment, $value)) {
                return $default;
            }
            $value = $value[$segment];
        }
        return $value;
    }
}
