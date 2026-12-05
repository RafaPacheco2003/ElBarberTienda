<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/** Datos de entrada inválidos (HTTP 422). Lleva el error de cada campo. */
final class ValidationException extends RuntimeException
{
    /** @param array<string, string> $errors campo → mensaje */
    public function __construct(private readonly array $errors, string $message = 'Revisa los datos enviados.')
    {
        parent::__construct($message);
    }

    public static function single(string $field, string $message): self
    {
        return new self([$field => $message], $message);
    }

    public function errors(): array
    {
        return $this->errors;
    }
}
