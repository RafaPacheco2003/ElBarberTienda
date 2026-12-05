<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Repository;
use App\Models\Theme;

final class ThemeRepository extends Repository
{
    protected const TABLE = 'themes';
    protected const COLUMNS = ['name', 'accent', 'accent_dark', 'dark', 'ink', 'background', 'soft', 'muted', 'line'];

    /** @return Theme[] el original primero */
    public function all(): array
    {
        return array_map([Theme::class, 'fromRow'], $this->pdo->query('SELECT * FROM themes ORDER BY is_default DESC, created_at, id')->fetchAll());
    }

    public function find(int $id): ?Theme
    {
        $stmt = $this->pdo->prepare('SELECT * FROM themes WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Theme::fromRow($row) : null;
    }

    public function findDefault(): ?Theme
    {
        $row = $this->pdo->query('SELECT * FROM themes WHERE is_default = 1 LIMIT 1')->fetch();
        return $row ? Theme::fromRow($row) : null;
    }

    public function insert(array $data): int
    {
        return $this->insertRow($data);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }

    public function nameExists(string $name, ?int $exceptId = null): bool
    {
        return $this->valueExists('name', $name, $exceptId);
    }
}
