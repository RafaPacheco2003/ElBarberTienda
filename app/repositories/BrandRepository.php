<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Brand;
use App\Core\Repository;
use PDO;

final class BrandRepository extends Repository
{
    protected const TABLE = 'brands';
    private const SELECT =
        'SELECT b.*, (SELECT COUNT(*) FROM product_brands pb WHERE pb.brand_id = b.id) AS product_count
           FROM brands b';

    protected const COLUMNS = ['slug', 'name', 'logo_needs_bg', 'show_in_marquee', 'sort_order', 'is_active'];

    /** @return Brand[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE b.is_active = 1' : '';
        return array_map([Brand::class, 'fromRow'], $this->pdo->query(self::SELECT . $where . ' ORDER BY b.sort_order, b.name')->fetchAll());
    }

    public function find(int $id): ?Brand
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE b.id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Brand::fromRow($row) : null;
    }

    /** @param int[] $ids @return int[] los ids que sí existen */
    public function existingIds(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $stmt = $this->pdo->prepare('SELECT id FROM brands WHERE id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
        $stmt->execute(array_values($ids));
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public function insert(array $data): int
    {
        return $this->insertRow($data);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }

    public function updateLogo(int $id, ?string $url): void
    {
        $this->pdo->prepare('UPDATE brands SET logo_url = ? WHERE id = ?')->execute([$url, $id]);
    }


    public function nameExists(string $name, ?int $exceptId = null): bool
    {
        return $this->valueExists('name', $name, $exceptId);
    }

    public function slugExists(string $slug, ?int $exceptId = null): bool
    {
        return $this->valueExists('slug', $slug, $exceptId);
    }
}
