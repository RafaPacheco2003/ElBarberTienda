<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Repository;
use App\Models\CategoryBanner;

/** Tabla category_banners: recuadros de "Compra por categoría" en la portada. */
final class CategoryBannerRepository extends Repository
{
    protected const TABLE = 'category_banners';
    protected const COLUMNS = ['category_id', 'title', 'is_wide', 'is_active'];

    /** @return CategoryBanner[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE is_active = 1' : '';
        return array_map(
            [CategoryBanner::class, 'fromRow'],
            $this->pdo->query('SELECT * FROM category_banners' . $where . ' ORDER BY sort_order, id')->fetchAll()
        );
    }

    public function find(int $id): ?CategoryBanner
    {
        $stmt = $this->pdo->prepare('SELECT * FROM category_banners WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? CategoryBanner::fromRow($row) : null;
    }

    /** El nuevo recuadro va al final. */
    public function insert(string $imageUrl, array $data): int
    {
        $next = (int) $this->pdo->query('SELECT COALESCE(MAX(sort_order), -1) + 1 FROM category_banners')->fetchColumn();
        return $this->insertRow($data, ['image_url' => $imageUrl, 'sort_order' => $next]);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }

    public function updateImage(int $id, string $url): void
    {
        $this->pdo->prepare('UPDATE category_banners SET image_url = ? WHERE id = ?')->execute([$url, $id]);
    }

    /** @return int[] */
    public function allIds(): array
    {
        return array_map('intval', $this->pdo->query('SELECT id FROM category_banners')->fetchAll(\PDO::FETCH_COLUMN));
    }

    /** @param int[] $ids en el nuevo orden */
    public function reorder(array $ids): void
    {
        $stmt = $this->pdo->prepare('UPDATE category_banners SET sort_order = ? WHERE id = ?');
        foreach (array_values($ids) as $order => $id) {
            $stmt->execute([$order, $id]);
        }
    }
}
