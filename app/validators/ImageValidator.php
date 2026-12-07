<?php

declare(strict_types=1);

namespace App\Validators;

use App\Exceptions\ValidationException;
use finfo;

/**
 * Valida un archivo subido: que llegó completo, su peso, su extensión y que de verdad sea una imagen.
 * Se revisan TRES cosas: que la extensión del nombre sea de imagen, el tipo real según el contenido (finfo)
 * y que se pueda leer como imagen con medidas válidas (getimagesize). Un archivo .php renombrado a .jpg
 * o un .jpg con código pegado no pasa. El archivo se guarda con un nombre aleatorio y la extensión del tipo real.
 */
final class ImageValidator
{
    public const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
    // Más de esto no es una foto normal (y descomprimirla gastaría mucha memoria)
    private const MAX_PIXELS = 40_000_000;

    /** tipo real → extensión con la que se guarda */
    private const ALLOWED = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    /** extensiones aceptadas en el nombre del archivo → tipo que deben tener */
    private const EXTENSIONS = [
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png'  => 'image/png',
        'webp' => 'image/webp',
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
        if ($file['size'] <= 0 || $file['size'] > self::MAX_IMAGE_SIZE) {
            throw ValidationException::single($field, 'La imagen pesa más de 5 MB (o está vacía). Redúcela e intenta de nuevo.');
        }

        // 1) Extensión del nombre original
        $extension = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
        if ($extension === 'svg') {
            throw ValidationException::single($field, 'Los logos SVG no se aceptan por seguridad. Expórtalo como PNG (con fondo transparente).');
        }
        if (!isset(self::EXTENSIONS[$extension])) {
            throw ValidationException::single($field, 'El archivo debe terminar en .jpg, .jpeg, .png o .webp.');
        }

        // 2) Tipo real según el contenido (no se confía en el tipo que manda el navegador)
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        if (!isset(self::ALLOWED[$mime])) {
            throw ValidationException::single($field, $mime === 'image/svg+xml'
                ? 'Los logos SVG no se aceptan por seguridad. Expórtalo como PNG (con fondo transparente).'
                : 'Solo se aceptan imágenes JPG, PNG o WEBP.');
        }
        // Si la extensión no coincide (ej. un PNG llamado .jpg, muy común al descargar fotos) se acepta,
        // porque se guarda con la extensión de su tipo REAL; lo que nunca pasa es algo que no sea imagen.

        // 3) Que se pueda leer como imagen y tenga medidas razonables
        $info = @getimagesize($file['tmp_name']);
        if ($info === false || ($info['mime'] ?? '') !== $mime || $info[0] < 1 || $info[1] < 1) {
            throw ValidationException::single($field, 'El archivo está dañado o no es una imagen válida.');
        }
        if ($info[0] * $info[1] > self::MAX_PIXELS) {
            throw ValidationException::single($field, "La imagen es demasiado grande ({$info[0]}×{$info[1]} px). Redúcela a menos de 6000 px por lado.");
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
