<?php
// Copia este archivo como config.php y llena los datos reales. config.php NO se sube a git.
return [
    'db' => [
        'host'     => 'srv1144.hstgr.io',
        'port'     => 3306,
        'database' => 'NOMBRE_DE_LA_BD',
        'username' => 'USUARIO',
        'password' => 'CONTRASENA',
        'charset'  => 'utf8mb4',
    ],
    'app' => [
        // true solo en tu computadora: muestra el detalle de los errores en la respuesta de la API
        'debug'       => false,
        // Carpeta pública del sitio (donde están index.html y uploads/)
        'public_path' => dirname(__DIR__) . '/public_html',
    ],
];
