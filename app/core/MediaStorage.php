<?php

declare(strict_types=1);

namespace App\Core;

/**
 * Dónde viven las imágenes que se suben desde el panel.
 *
 * Hostinger publica el repositorio de Git en la carpeta del sitio y, al publicar,
 * borra lo que no está en Git (las imágenes del panel). Por eso se guardan FUERA de
 * esa carpeta, en una carpeta "elbarber-media" que ningún deploy toca:
 *
 *   1) config.php → 'app' => ['media_path' => '/ruta/que/quieras']   (si se pone)
 *   2) /home/<usuario>/elbarber-media                               (Hostinger)
 *   3) si nada de lo anterior se puede usar: public_html/uploads (como antes)
 *
 * La dirección pública NO cambia: sigue siendo uploads/<carpeta>/<nombre>.
 * Si el archivo no está en public_html/uploads, uploads/.htaccess lo pide a api/media.php.
 */
final class MediaStorage
{
    public const DIR_NAME = 'elbarber-media';
    /** Solo archivos subidos desde el panel: carpeta conocida + nombre aleatorio de 32 caracteres. */
    public const OWN_FILE = '#^uploads/(products|categories|brands|hero|clients|site)/[0-9a-f]{32}\.(jpg|png|webp)$#';

    private ?string $root = null;
    private bool $resolved = false;

    public function __construct(private readonly Config $config)
    {
    }

    /** Carpeta persistente (sin "/" final) o null si no hay ninguna usable. */
    public function root(): ?string
    {
        if ($this->resolved) {
            return $this->root;
        }
        $this->resolved = true;
        foreach ($this->candidates() as $dir) {
            $dir = rtrim($dir, '/');
            if ($dir !== '' && ((is_dir($dir) && is_writable($dir)) || (!is_dir($dir) && is_writable(dirname($dir)) && @mkdir($dir, 0755, true)))) {
                return $this->root = $dir;
            }
        }
        return null;
    }

    /** Ruta del archivo en la carpeta persistente, o null. $url = "uploads/<carpeta>/<nombre>". */
    public function path(string $url): ?string
    {
        $root = $this->root();
        return $root !== null && preg_match(self::OWN_FILE, $url) ? $root . '/' . substr($url, strlen('uploads/')) : null;
    }

    /** @return string[] */
    private function candidates(): array
    {
        $list = [];
        $configured = (string) $this->config->get('app.media_path', '');
        if ($configured !== '') {
            return [$configured]; // si se configuró, solo esa (no se adivina otra)
        }
        // Carpeta personal del usuario del hosting (fuera de cualquier carpeta pública)
        $home = getenv('HOME') ?: '';
        if ($home === '' && function_exists('posix_getpwuid') && function_exists('posix_geteuid')) {
            $home = (string) (posix_getpwuid(posix_geteuid())['dir'] ?? '');
        }
        if ($home === '' && preg_match('#^(/home/[^/]+)/#', BASE_PATH . '/', $m)) {
            $home = $m[1];
        }
        if ($home !== '' && $home !== '/' && !str_starts_with(BASE_PATH . '/', rtrim($home, '/') . '/' . self::DIR_NAME . '/')) {
            $list[] = rtrim($home, '/') . '/' . self::DIR_NAME;
        }
        return $list;
    }
}
