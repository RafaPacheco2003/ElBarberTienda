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
            throw ValidationException::single($field, $this->postTooLarge()
                ? 'La imagen es más pesada de lo que acepta el servidor (' . ini_get('post_max_size') . '). Usa una de menos de 5 MB.'
                : 'Selecciona una imagen.');
        }
        $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($error !== UPLOAD_ERR_OK) {
            throw ValidationException::single($field, match ($error) {
                UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'La imagen es más pesada de lo que acepta el servidor (' . ini_get('upload_max_filesize') . ').',
                UPLOAD_ERR_PARTIAL => 'La imagen no terminó de subir. Revisa tu conexión e intenta de nuevo.',
                UPLOAD_ERR_NO_FILE => 'Selecciona una imagen.',
                default => "El servidor no pudo recibir la imagen (código {$error}). Avisa al encargado del sitio.",
            });
        }
        if (!is_uploaded_file($file['tmp_name'])) {
            throw ValidationException::single($field, 'La imagen no se pudo subir. Intenta de nuevo.');
        }
        if ($file['size'] > self::MAX_IMAGE_SIZE) {
            throw ValidationException::single($field, 'La imagen pesa más de 5 MB. Redúcela e intenta de nuevo.');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        if (!isset(self::ALLOWED[$mime])) {
            throw ValidationException::single($field, $mime === 'image/svg+xml'
                ? 'Los logos SVG no se aceptan por seguridad. Expórtalo como PNG (con fondo transparente).'
                : 'Solo se aceptan imágenes JPG, PNG o WEBP.');
        }
        return self::ALLOWED[$mime];
    }

    /** Si el envío supera post_max_size, PHP descarta el archivo sin avisar. */
    private function postTooLarge(): bool
    {
        $limit = ini_get('post_max_size');
        $bytes = (int) $limit * match (strtoupper(substr((string) $limit, -1))) { 'G' => 1 << 30, 'M' => 1 << 20, 'K' => 1 << 10, default => 1 };
        return $bytes > 0 && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > $bytes;
    }
}
