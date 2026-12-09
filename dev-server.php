<?php

/**
 * Solo para probar en tu computadora (en Hostinger no se usa):
 *
 *   php -S localhost:8000 -t public_html dev-server.php
 *
 * Imita lo que hace public_html/.htaccess: /api/* va al backend y lo demás se sirve como archivo.
 */
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($path === '/api/media.php') {
    require __DIR__ . '/public_html/api/media.php';
    return true;
}
if (str_starts_with($path, '/api/')) {
    require __DIR__ . '/public_html/api/index.php';
    return true;
}
if (str_starts_with($path, '/uploads/') && preg_match('/\.(php\d?|phtml|phar)$/i', $path)) {
    http_response_code(403);
    return true;
}
// Imagen subida desde el panel que vive en la carpeta persistente (igual que uploads/.htaccess)
if (preg_match('#^/uploads/((products|categories|brands|hero|clients|site)/[0-9a-f]{32}\.(jpg|png|webp))$#', $path, $m)
    && !is_file(__DIR__ . '/public_html' . $path)) {
    $_GET['f'] = $m[1];
    require __DIR__ . '/public_html/api/media.php';
    return true;
}
return false;
