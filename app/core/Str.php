<?php

declare(strict_types=1);

namespace App\Core;

final class Str
{
    /** "Máquinas & Más" → "maquinas-mas" */
    public static function slug(string $text): string
    {
        $text = strtr(mb_strtolower($text), [
            'á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n',
            'à' => 'a', 'è' => 'e', 'ì' => 'i', 'ò' => 'o', 'ù' => 'u', 'ç' => 'c',
        ]);
        $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
        return trim($text, '-') ?: 'item';
    }

    /** Slug que no existe todavía: "pomada", "pomada-2", "pomada-3"… */
    public static function uniqueSlug(string $text, callable $exists): string
    {
        $base = self::slug($text);
        for ($n = 2, $slug = $base; $exists($slug); $n++) {
            $slug = "{$base}-{$n}";
        }
        return $slug;
    }
}
