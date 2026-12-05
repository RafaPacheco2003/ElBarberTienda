<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Repository;
use App\Models\Location;

final class LocationRepository extends Repository
{
    protected const TABLE = 'locations';
    protected const COLUMNS = ['name', 'address', 'map_embed_url', 'sort_order', 'is_active'];

    /** @return Location[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE is_active = 1' : '';
        return array_map([Location::class, 'fromRow'], $this->pdo->query('SELECT * FROM locations' . $where . ' ORDER BY sort_order, id')->fetchAll());
    }

    public function find(int $id): ?Location
    {
        $stmt = $this->pdo->prepare('SELECT * FROM locations WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Location::fromRow($row) : null;
    }

    public function insert(array $data): int
    {
        return $this->insertRow($data);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }
}
