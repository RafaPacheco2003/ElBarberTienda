<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Config;
use App\Core\MediaStorage;
use App\Exceptions\ValidationException;
use App\Validators\ImageValidator;
use RuntimeException;

/**
 * Guarda y borra las imágenes subidas desde el panel.
 * Se guardan en la carpeta persistente (MediaStorage: fuera de lo que publica Git, así un deploy
 * no las borra). La dirección pública sigue siendo uploads/<carpeta>/<nombre>.
 */
final class ImageService
{
    private const FOLDERS = ['products', 'categories', 'brands', 'hero', 'clients', 'site'];

    // Solo los archivos que creó este servicio (nombre aleatorio de 32 caracteres) se pueden borrar.
    // Las fotos originales del catálogo pueden estar compartidas entre productos, banners y carrusel.
    private const OWN_FILE = MediaStorage::OWN_FILE;

    public function __construct(
        private readonly Config $config,
        private readonly ImageValidator $validator,
        private readonly MediaStorage $media
    ) {
    }

    /** @return string ruta pública, por ejemplo "uploads/products/3f2a….jpg" */
    public function store(?array $file, string $folder): string
    {
        if (!in_array($folder, self::FOLDERS, true)) {
            throw new RuntimeException("Carpeta de imágenes no permitida: {$folder}");
        }
        $extension = $this->validator->validate($file);

        $root = $this->media->root();
        $directory = $root !== null ? "{$root}/{$folder}" : $this->publicPath() . "/uploads/{$folder}";
        if ((!is_dir($directory) && !@mkdir($directory, 0755, true)) || !is_writable($directory)) {
            error_log("ImageService: no se puede escribir en {$directory}");
            throw ValidationException::single('image', "El servidor no tiene permiso para guardar imágenes en uploads/{$folder}. Revisa los permisos de esa carpeta (755).");
        }
        $name = bin2hex(random_bytes(16)) . '.' . $extension;
        if (!move_uploaded_file($file['tmp_name'], "{$directory}/{$name}")) {
            throw ValidationException::single('image', 'El servidor no pudo guardar la imagen. Intenta de nuevo.');
        }
        return "uploads/{$folder}/{$name}";
    }

    public function delete(?string $url): void
    {
        if ($url !== null && preg_match(self::OWN_FILE, $url)) {
            @unlink($this->publicPath() . '/' . $url);
            $stored = $this->media->path($url);
            if ($stored !== null) {
                @unlink($stored);
            }
        }
    }

    /** ¿El archivo existe en el servidor? (la BD puede apuntar a uno que se borró al subir carpetas) */
    public function exists(?string $url): bool
    {
        if ($url === null || str_contains($url, '..')) {
            return false;
        }
        $url = ltrim($url, '/');
        $public = $this->publicPath() . '/' . $url;
        $stored = $this->media->path($url);
        if ($stored !== null && is_file($stored)) {
            return true;
        }
        if (!is_file($public)) {
            return false;
        }
        // Imagen del panel que todavía está dentro del sitio (subida antes, o restaurada de una
        // copia de seguridad): se copia a la carpeta persistente para que el próximo deploy no la borre.
        if ($stored !== null && (is_dir(dirname($stored)) || @mkdir(dirname($stored), 0755, true))) {
            @copy($public, $stored);
        }
        return true;
    }

    private function publicPath(): string
    {
        return rtrim((string) $this->config->get('app.public_path'), '/');
    }
}
