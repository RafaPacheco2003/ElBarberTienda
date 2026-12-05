<?php

declare(strict_types=1);

namespace App\Validators;

use App\Core\Validator;

/**
 * Acepta el código completo para insertar de Google Maps (<iframe src="…">) o solo el enlace.
 * Solo se permiten mapas de google.com/maps/embed, para que nadie pueda meter otra página en la tienda.
 */
final class LocationValidator extends Validator
{
    protected function rules(): void
    {
        $this->string('name', true, 100);
        $this->string('address', false, 255);
        $this->string('map', true, 4000);
        $this->integer('sortOrder', false);
        $this->boolean('isActive', true);

        $map = (string) $this->value('map');
        if ($map === '') {
            return;
        }
        // Si pegaron el <iframe>, se toma solo el src
        if (preg_match('/src\s*=\s*["\']([^"\']+)["\']/i', $map, $m)) {
            $map = $m[1];
        }
        $map = html_entity_decode(trim($map), ENT_QUOTES);
        if (!preg_match('#^https://(www\.)?google\.[a-z.]+/maps/embed\?[^\s"\'<>]+$#i', $map) || strlen($map) > 1000) {
            $this->fail('map', 'Pega el código de Google Maps: en el mapa toca Compartir → Insertar un mapa → Copiar HTML.');
            return;
        }
        $this->set('map', $map);
    }
}
