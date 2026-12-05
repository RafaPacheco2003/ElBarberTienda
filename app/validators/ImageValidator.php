<?php

declare(strict_types=1);

namespace App\Validators;

use App\Exceptions\ValidationException;
use finfo;

/** Valida un archivo subido: que llegó completo, su peso y que de verdad sea una imagen. */
final class ImageValidator
{
    public const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

    private const ALLOWED = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    /** @return string extensión segura según el contenido real del archivo */
    public function validate(?array $file, string $field = 'image'): string
    {
        if ($file === null) {
            throw ValidationException::single($field, 'Selecciona una imagen.');
        }
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            throw ValidationException::single($field, 'La imagen no se pudo subir. Intenta de nuevo.');
        }
        if ($file['size'] > self::MAX_IMAGE_SIZE) {
            throw ValidationException::single($field, 'La imagen pesa más de 5 MB.');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        if (!isset(self::ALLOWED[$mime])) {
            throw ValidationException::single($field, 'Solo se aceptan imágenes JPG, PNG o WEBP.');
        }
        return self::ALLOWED[$mime];
    }
}
