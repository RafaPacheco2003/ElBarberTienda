<?php

declare(strict_types=1);

namespace App\Core;

use App\Exceptions\NotFoundException;
use App\Exceptions\TooManyRequestsException;
use App\Exceptions\UnauthorizedException;
use App\Exceptions\ValidationException;
use PDOException;
use Throwable;

/** Convierte cualquier excepción en una respuesta JSON y registra los errores inesperados. */
final class ExceptionHandler
{
    public function __construct(private readonly Config $config)
    {
    }

    public function handle(Throwable $e): Response
    {
        return match (true) {
            $e instanceof ValidationException   => Response::json(['message' => $e->getMessage(), 'errors' => $e->errors()], 422),
            $e instanceof NotFoundException     => Response::json(['message' => $e->getMessage()], 404),
            $e instanceof UnauthorizedException => Response::json(['message' => $e->getMessage()], $e->status()),
            $e instanceof TooManyRequestsException => Response::json(['message' => $e->getMessage(), 'retryAfter' => $e->retryAfter()], 429)
                ->withHeader('Retry-After', (string) $e->retryAfter()),
            default                             => $this->serverError($e),
        };
    }

    private function serverError(Throwable $e): Response
    {
        $this->log($e);
        $body = ['message' => $this->isConnectionError($e)
            ? 'No hay conexión con la base de datos. Revisa los datos de config/config.php.'
            : 'Ocurrió un error en el servidor.'];
        if ($this->config->get('app.debug')) {
            $body['debug'] = $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine();
        }
        return Response::json($body, 500);
    }

    /** Errores de MySQL al conectar: acceso denegado (1045), BD inexistente (1049), servidor inalcanzable (2002/2005). */
    private function isConnectionError(Throwable $e): bool
    {
        return $e instanceof PDOException && preg_match('/SQLSTATE\[(HY000|08\d{3})\] \[(1045|1049|2002|2005|2006)\]/', $e->getMessage()) === 1;
    }

    private function log(Throwable $e): void
    {
        $line = sprintf("[%s] %s: %s in %s:%d\n", date('c'), $e::class, $e->getMessage(), $e->getFile(), $e->getLine());
        @file_put_contents(BASE_PATH . '/storage/logs/app.log', $line, FILE_APPEND | LOCK_EX);
    }
}
