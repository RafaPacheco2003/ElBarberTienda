<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/** Se pasó del límite de peticiones (HTTP 429). */
final class TooManyRequestsException extends RuntimeException
{
    public function __construct(string $message, private readonly int $retryAfter)
    {
        parent::__construct($message);
    }

    /** Segundos que debe esperar antes de intentar de nuevo. */
    public function retryAfter(): int
    {
        return $this->retryAfter;
    }
}
