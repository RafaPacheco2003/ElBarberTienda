<?php

declare(strict_types=1);

namespace App\Core;

use PDO;

/** Crea la conexión PDO a MySQL/MariaDB. */
final class Database
{
    public static function connect(array $db): PDO
    {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $db['host'],
            $db['port'] ?? 3306,
            $db['database'],
            $db['charset'] ?? 'utf8mb4'
        );

        return new PDO($dsn, $db['username'], $db['password'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Consultas preparadas reales: los valores viajan aparte del SQL (protección contra inyección SQL)
            PDO::ATTR_EMULATE_PREPARES   => false,
            // Nunca varias sentencias en una sola llamada ("...; DROP TABLE ...")
            self::multiStatementsAttribute() => false,
        ]);
    }

    /** PHP 8.4+ movió la constante a Pdo\Mysql (la antigua da aviso de obsoleta en 8.5). */
    private static function multiStatementsAttribute(): int
    {
        return PHP_VERSION_ID >= 80400 ? \Pdo\Mysql::ATTR_MULTI_STATEMENTS : PDO::MYSQL_ATTR_MULTI_STATEMENTS;
    }
}
