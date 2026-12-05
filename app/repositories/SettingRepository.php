<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class SettingRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<string, string> clave → valor */
    public function all(): array
    {
        return $this->pdo->query('SELECT `key`, value FROM site_settings')->fetchAll(PDO::FETCH_KEY_PAIR);
    }

    /** Crea o actualiza un ajuste. */
    public function set(string $key, string $value, ?int $userId): void
    {
        $this->pdo->prepare(
            'INSERT INTO site_settings (`key`, value, updated_by) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE value = VALUES(value), updated_by = VALUES(updated_by)'
        )->execute([$key, $value, $userId]);
    }
}
