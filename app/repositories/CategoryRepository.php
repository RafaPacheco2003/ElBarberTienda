<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Category;
use App\Core\Repository;
use PDO;

final class CategoryRepository extends Repository
{
    protected const TABLE = 'categories';
    // Productos de la categoría y de sus subcategorías
    private const IN_TREE = '(p.category_id = c.id OR p.category_id IN (SELECT h.id FROM categories h WHERE h.parent_id = c.id))';

    private const SELECT =
        'SELECT c.*,
                (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count,
                (SELECT COUNT(*) FROM products p WHERE ' . self::IN_TREE . ') AS total_products,
                (SELECT COUNT(*) FROM categories h WHERE h.parent_id = c.id) AS child_count,
                (SELECT pi.url FROM products p JOIN product_images pi ON pi.product_id = p.id
                  WHERE ' . self::IN_TREE . ' AND p.is_active = 1
                  ORDER BY p.sort_order, p.id, pi.sort_order LIMIT 1) AS product_image_url
           FROM categories c';

    protected const COLUMNS = ['parent_id', 'slug', 'name', 'use_product_image', 'sort_order', 'is_active'];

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

    /**
     * Ordena un grupo de categorías hermanas. Las demás no se mueven: el grupo ocupa los mismos
     * lugares que ya tenía, en el orden nuevo, y luego se renumera toda la tabla (0, 1, 2…).
     * @param int[] $ids
     */
    public function reorderGroup(array $ids): void
    {
        $all = array_map('intval', $this->pdo->query('SELECT id FROM categories ORDER BY sort_order, id')->fetchAll(PDO::FETCH_COLUMN));
        $queue = array_values($ids);
        foreach ($all as $position => $id) {
            if (in_array($id, $ids, true)) {
                $all[$position] = array_shift($queue);
            }
        }
        $stmt = $this->pdo->prepare('UPDATE categories SET sort_order = ? WHERE id = ?');
        foreach ($all as $order => $id) {
            $stmt->execute([$order, $id]);
        }
    }

    public function updateImage(int $id, ?string $url): void
    {
        $this->pdo->prepare('UPDATE categories SET image_url = ? WHERE id = ?')->execute([$url, $id]);
    }
}
