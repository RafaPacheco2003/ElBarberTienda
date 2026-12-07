<?php

declare(strict_types=1);

namespace App\Core;

use PDO;
use Throwable;

/**
 * Aplica los archivos de database/migrations/ que aún no se han ejecutado (tabla "migrations").
 * Lo usan database/migrate.php (terminal) y la API, que lo corre sola después de subir cambios:
 * guarda una "huella" de la carpeta en storage/ y solo toca la base de datos cuando la carpeta cambió.
 */
final class Migrator
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /**
     * @param callable(string): void|null $log recibe "Aplicada: 010_…sql"
     * @return string[] migraciones aplicadas
     */
    public function run(string $directory, ?callable $log = null): array
    {
        $this->pdo->exec('CREATE TABLE IF NOT EXISTS migrations (
            name       VARCHAR(255) NOT NULL PRIMARY KEY,
            applied_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

        $applied = $this->pdo->query('SELECT name FROM migrations')->fetchAll(PDO::FETCH_COLUMN);
        $done = [];
        foreach (self::files($directory) as $file) {
            $name = basename($file);
            if (in_array($name, $applied, true)) {
                continue;
            }
            // Quita comentarios y separa por ";" al final de línea
            $sql = preg_replace('/^\s*--.*$/m', '', (string) file_get_contents($file));
            foreach (preg_split('/;\s*$/m', (string) $sql) as $statement) {
                if (trim($statement) !== '') {
                    $this->pdo->exec($statement);
                }
            }
            $this->pdo->prepare('INSERT INTO migrations (name) VALUES (?)')->execute([$name]);
            $done[] = $name;
            if ($log !== null) {
                $log("Aplicada: {$name}");
            }
        }
        return $done;
    }

    /**
     * Para la API: si la carpeta de migraciones cambió desde la última revisión, aplica las pendientes.
     * Solo una petición a la vez lo hace (bloqueo de archivo). Si una migración falla, se anota en el log
     * y no se vuelve a intentar hasta que cambie la carpeta (así no falla en cada visita).
     */
    public static function autoRun(callable $pdo, string $directory, string $stateFile): void
    {
        if (!is_dir($directory)) {
            return; // la carpeta database/ no se subió al servidor
        }
        $fingerprint = self::fingerprint($directory);
        if (@file_get_contents($stateFile) === $fingerprint) {
            return; // nada nuevo: no se toca la base de datos
        }
        $dir = dirname($stateFile);
        if ((!is_dir($dir) && !@mkdir($dir, 0755, true)) || ($lock = @fopen($stateFile . '.lock', 'c')) === false) {
            error_log("Migrator: no se puede escribir en {$dir}; corre php database/migrate.php a mano.");
            return;
        }
        try {
            flock($lock, LOCK_EX);
            if (@file_get_contents($stateFile) === $fingerprint) {
                return; // otra petición ya lo hizo mientras esperábamos
            }
            try {
                $applied = (new self($pdo()))->run($directory);
                if ($applied) {
                    self::log('Migraciones aplicadas automáticamente: ' . implode(', ', $applied));
                }
            } catch (Throwable $e) {
                self::log('Falló la migración automática: ' . $e->getMessage() . ' — corrígela y corre php database/migrate.php');
            }
            @file_put_contents($stateFile, $fingerprint, LOCK_EX);
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    /** @return string[] */
    private static function files(string $directory): array
    {
        $files = glob(rtrim($directory, '/') . '/*.sql') ?: [];
        sort($files);
        return $files;
    }

    private static function fingerprint(string $directory): string
    {
        $parts = array_map(static fn (string $f) => basename($f) . ':' . filesize($f) . ':' . filemtime($f), self::files($directory));
        return sha1(implode('|', $parts));
    }

    private static function log(string $message): void
    {
        @file_put_contents(BASE_PATH . '/storage/logs/app.log', sprintf("[%s] %s\n", date('c'), $message), FILE_APPEND | LOCK_EX);
    }
}
