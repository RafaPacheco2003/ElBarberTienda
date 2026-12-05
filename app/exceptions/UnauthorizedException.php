<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/** Sin sesión (HTTP 401) o sin permiso para la acción (HTTP 403). */
final class UnauthorizedException extends RuntimeException
{
    public function __construct(string $message = 'Inicia sesión para continuar.', private readonly int $status = 401)
    {
        parent::__construct($message);
    }

    public static function forbidden(string $message = 'No tienes permiso para esta acción.'): self
    {
        return new self($message, 403);
    }

    public function status(): int
    {
        return $this->status;
    }
}
