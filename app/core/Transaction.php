<?php

declare(strict_types=1);

namespace App\Core;

use PDO;
use Throwable;

/** Ejecuta varias operaciones de repositorio como una sola: o todas o ninguna. */
final class Transaction
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function run(callable $callback): mixed
    {
        $this->pdo->beginTransaction();
        try {
            $result = $callback();
            $this->pdo->commit();
            return $result;
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
