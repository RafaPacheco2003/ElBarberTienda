<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Category;
use App\Models\CategoryBanner;
use App\Core\Repository;
use PDO;

final class CategoryRepository extends Repository
{
    protected const TABLE = 'categories';
    private const SELECT =
        'SELECT c.*,
                (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count,
                (SELECT COUNT(*) FROM categories h WHERE h.parent_id = c.id) AS child_count
           FROM categories c';

    protected const COLUMNS = ['parent_id', 'brand_id', 'slug', 'name', 'sort_order', 'is_active'];

    /** @return Category[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE c.is_active = 1' : '';
        return array_map(
            [Category::class, 'fromRow'],
            $this->pdo->query(self::SELECT . $where . ' ORDER BY c.sort_order, c.id')->fetchAll()
        );
    }

    public function find(int $id): ?Category
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE c.id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Category::fromRow($row) : null;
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

    public function slugExists(string $slug, ?int $exceptId = null): bool
    {
        return $this->valueExists('slug', $slug, $exceptId);
    }

    /** @return CategoryBanner[] banners de "Compra por categoría" */
    public function banners(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE is_active = 1' : '';
        return array_map(
            [CategoryBanner::class, 'fromRow'],
            $this->pdo->query('SELECT * FROM category_banners' . $where . ' ORDER BY sort_order, id')->fetchAll()
        );
    }
}
