<?php

declare(strict_types=1);

namespace App\Core;

use App\Exceptions\TooManyRequestsException;

/**
 * Límite de peticiones por ventana de tiempo (rate limiting), guardado en archivos de storage/ratelimit/.
 * No usa la base de datos: así frena también los ataques que buscan saturarla.
 *
 * Cada "llave" (por ejemplo "api|1.2.3.4" o "login|1.2.3.4|juan") cuenta sus intentos dentro de la ventana.
 * Si el servidor no puede escribir en la carpeta, deja pasar la petición (y lo anota en el log).
 */
final class RateLimiter
{
    private ?string $directory = null;

    /**
     * Suma un intento y lanza 429 si ya se pasó del límite.
     * @param int $max    intentos permitidos
     * @param int $window segundos de la ventana
     */
    public function hit(string $key, int $max, int $window, string $message = 'Demasiadas peticiones. Espera un momento e intenta de nuevo.'): void
    {
        $retry = $this->update($key, $window, 1, $max);
        if ($retry !== null) {
            throw new TooManyRequestsException($message, $retry);
        }
    }

    /** ¿Ya se alcanzó el límite? (no suma intento). Devuelve los segundos que faltan o null. */
    public function blockedFor(string $key, int $max, int $window): ?int
    {
        return $this->update($key, $window, 0, $max - 1);
    }

    /** Suma un intento sin lanzar error (por ejemplo, una contraseña incorrecta). */
    public function record(string $key, int $window): void
    {
        $this->update($key, $window, 1, PHP_INT_MAX);
    }

    public function clear(string $key): void
    {
        $file = $this->file($key);
        if ($file !== null && is_file($file)) {
            @unlink($file);
        }
    }

    /** IP del visitante. Solo REMOTE_ADDR: los encabezados X-Forwarded-For los puede inventar cualquiera. */
    public static function clientIp(): string
    {
        $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
        return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : '0.0.0.0';
    }

    /**
     * Lee y actualiza el contador con bloqueo de archivo (dos peticiones al mismo tiempo no se pisan).
     * @return int|null segundos de espera si el contador quedó por encima de $max, si no null
     */
    private function update(string $key, int $window, int $add, int $max): ?int
    {
        $file = $this->file($key);
        if ($file === null) {
            return null;
        }
        $handle = @fopen($file, 'c+');
        if ($handle === false) {
            return null;
        }
        try {
            flock($handle, LOCK_EX);
            $now = time();
            $data = json_decode((string) stream_get_contents($handle), true);
            if (!is_array($data) || ($data['reset'] ?? 0) <= $now) {
                $data = ['hits' => 0, 'reset' => $now + $window];
            }
            $data['hits'] += $add;
            if ($add > 0) {
                ftruncate($handle, 0);
                rewind($handle);
                fwrite($handle, json_encode($data));
                fflush($handle);
            }
            return $data['hits'] > $max ? max(1, $data['reset'] - $now) : null;
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
            $this->collectGarbage();
        }
    }

    private function file(string $key): ?string
    {
        $dir = $this->directory();
        return $dir === null ? null : $dir . '/' . hash('sha256', $key) . '.json';
    }

    private function directory(): ?string
    {
        if ($this->directory !== null) {
            return $this->directory ?: null;
        }
        $dir = BASE_PATH . '/storage/ratelimit';
        if ((!is_dir($dir) && !@mkdir($dir, 0755, true)) || !is_writable($dir)) {
            error_log("RateLimiter: no se puede escribir en {$dir}; el límite de peticiones está desactivado.");
            $this->directory = '';
            return null;
        }
        return $this->directory = $dir;
    }

    /** De vez en cuando (1 de cada 200 peticiones) borra los contadores vencidos. */
    private function collectGarbage(): void
    {
        if (random_int(1, 200) !== 1 || ($dir = $this->directory()) === null) {
            return;
        }
        $limit = time() - 86400;
        foreach (glob($dir . '/*.json') ?: [] as $file) {
            if (@filemtime($file) < $limit) {
                @unlink($file);
            }
        }
    }
}
