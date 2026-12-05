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
}
