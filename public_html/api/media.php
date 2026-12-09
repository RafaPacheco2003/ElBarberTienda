<?php

declare(strict_types=1);

/**
 * Entrega las imágenes subidas desde el panel que viven en la carpeta persistente
 * (fuera de lo que publica Git; ver app/core/MediaStorage.php).
 * Llega aquí desde uploads/.htaccess cuando el archivo no está en public_html/uploads.
 * Igual que en uploads/.htaccess: solo se entregan si las pide la propia página.
 */

use App\Core\MediaStorage;

$deny = static function (int $code): never {
    http_response_code($code);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    exit($code === 404 ? 'No encontrado' : 'Prohibido');
};

try {
    $container = require dirname(__DIR__, 2) . '/bootstrap.php';
} catch (Throwable $e) {
    error_log('media.php: ' . $e->getMessage());
    $deny(404);
}

$file = (string) ($_GET['f'] ?? '');
$url = 'uploads/' . $file;
if (!preg_match(MediaStorage::OWN_FILE, $url)) {
    $deny(404);
}

// Solo dentro de la página (la tienda o el panel): mismo dominio o la computadora local
$referer = (string) ($_SERVER['HTTP_REFERER'] ?? '');
$refHost = strtolower((string) parse_url($referer, PHP_URL_HOST));
$host = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
if ($refHost === '' || ($refHost !== $host && $refHost !== 'www.' . $host && !in_array($refHost, ['localhost', '127.0.0.1'], true))) {
    $deny(403);
}

try {
    $path = $container->get(MediaStorage::class)->path($url);
} catch (Throwable $e) {
    error_log('media.php: ' . $e->getMessage());
    $deny(404);
}
if ($path === null || !is_file($path)) {
    $deny(404);
}

$types = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
$mtime = (int) filemtime($path);
$size = (int) filesize($path);
$etag = '"' . dechex($mtime) . '-' . dechex($size) . '"';

header('Content-Type: ' . $types[strtolower(pathinfo($path, PATHINFO_EXTENSION))]);
header('X-Content-Type-Options: nosniff');
// "private": igual que las demás imágenes, ningún caché compartido (CDN) la guarda
header('Cache-Control: private, no-cache, must-revalidate');
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $mtime) . ' GMT');
header('ETag: ' . $etag);
if (trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag) {
    http_response_code(304);
    exit;
}
header('Content-Length: ' . $size);
readfile($path);
