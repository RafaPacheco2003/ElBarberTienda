<?php

/**
 * Solo para probar en tu computadora (en Hostinger no se usa):
 *
 *   php -S localhost:8000 -t public_html dev-server.php
 *
 * Imita lo que hace public_html/.htaccess: /api/* va al backend y lo demás se sirve como archivo.
 */
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (str_starts_with($path, '/api/')) {
    require __DIR__ . '/public_html/api/index.php';
    return true;
}
if (str_starts_with($path, '/uploads/') && preg_match('/\.(php\d?|phtml|phar)$/i', $path)) {
    http_response_code(403);
    return true;
}
return false;
