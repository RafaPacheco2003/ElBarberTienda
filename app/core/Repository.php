<?php

declare(strict_types=1);

namespace App\Core;

use PDO;

/**
 * Operaciones comunes de los repositorios sobre una tabla con id autoincremental.
 * Cada repositorio indica su tabla y las columnas que se pueden escribir.
 */
abstract class Repository
{
    protected const TABLE = '';
    protected const COLUMNS = [];

    public function __construct(protected readonly PDO $pdo)
    {
    }

    public function delete(int $id): void
    {
        $this->pdo->prepare('DELETE FROM ' . static::TABLE . ' WHERE id = ?')->execute([$id]);
    }

    protected function insertRow(array $data, array $extra = []): int
    {
        $row = $this->pick($data) + $extra;
        $placeholders = implode(', ', array_fill(0, count($row), '?'));
        $this->pdo->prepare('INSERT INTO ' . static::TABLE . ' (' . implode(', ', array_keys($row)) . ") VALUES ({$placeholders})")
            ->execute(array_values($row));
        return (int) $this->pdo->lastInsertId();
    }

    protected function updateRow(int $id, array $data, array $extra = []): void
    {
        $row = $this->pick($data) + $extra;
        $set = implode(', ', array_map(static fn (string $column) => "{$column} = ?", array_keys($row)));
        $this->pdo->prepare('UPDATE ' . static::TABLE . " SET {$set} WHERE id = ?")->execute([...array_values($row), $id]);
    }

    /** ¿Hay otra fila (distinta de $exceptId) con ese valor en la columna? */
    protected function valueExists(string $column, mixed $value, ?int $exceptId): bool
    {
        // El nombre de columna va dentro del SQL (no puede ir como "?"): solo letras minúsculas y "_"
        if (preg_match('/^[a-z_]+$/', $column) !== 1) {
            throw new \InvalidArgumentException("Columna no permitida: {$column}");
        }
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM ' . static::TABLE . " WHERE {$column} = ? AND id <> ?");
        $stmt->execute([$value, $exceptId ?? 0]);
        return (int) $stmt->fetchColumn() > 0;
    }

    /** Solo las columnas permitidas; los booleanos se guardan como 0/1. */
    private function pick(array $data): array
    {
        $row = [];
        foreach (static::COLUMNS as $column) {
            $row[$column] = is_bool($data[$column] ?? null) ? (int) $data[$column] : ($data[$column] ?? null);
        }
        return $row;
    }
}
