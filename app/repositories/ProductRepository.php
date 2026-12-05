<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Product;
use App\Core\Repository;
use PDO;

final class ProductRepository extends Repository
{
    protected const TABLE = 'products';
    private const SELECT =
        'SELECT p.*, c.name AS category_name, t.name AS type_name
           FROM products p
           JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_types t ON t.id = p.product_type_id';

    protected const COLUMNS = ['category_id', 'product_type_id', 'slug', 'name', 'description', 'price', 'compare_at_price', 'is_featured', 'is_active'];

    public function __construct(
        PDO $pdo,
        private readonly ProductImageRepository $images
    ) {
        parent::__construct($pdo);
    }

    /** @return Product[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE p.is_active = 1 AND c.is_active = 1' : '';
        $rows = $this->pdo->query(self::SELECT . $where . ' ORDER BY p.sort_order, p.id')->fetchAll();
        $brands = $this->brandsByProduct();
        $images = $this->images->allGroupedByProduct();

        return array_map(
            static fn (array $row) => Product::fromRow($row, $brands[$row['id']] ?? [], $images[$row['id']] ?? []),
            $rows
        );
    }

    public function find(int $id): ?Product
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE p.id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return Product::fromRow($row, $this->brandsByProduct($id)[$id] ?? [], $this->images->findByProduct($id));
    }

    public function insert(array $data, ?int $userId): int
    {
        $nextOrder = (int) $this->pdo->query('SELECT COALESCE(MAX(sort_order) + 1, 0) FROM products')->fetchColumn();
        return $this->insertRow($data, ['sort_order' => $nextOrder, 'created_by' => $userId, 'updated_by' => $userId]);
    }

    public function update(int $id, array $data, ?int $userId): void
    {
        $this->updateRow($id, $data, ['updated_by' => $userId]);
    }


    /** @param int[] $brandIds en orden (la primera es la principal) */
    public function syncBrands(int $productId, array $brandIds): void
    {
        $this->pdo->prepare('DELETE FROM product_brands WHERE product_id = ?')->execute([$productId]);
        $insert = $this->pdo->prepare('INSERT INTO product_brands (product_id, brand_id, sort_order) VALUES (?, ?, ?)');
        foreach (array_values($brandIds) as $order => $brandId) {
            $insert->execute([$productId, $brandId, $order]);
        }
    }

    public function slugExists(string $slug, ?int $exceptId = null): bool
    {
        return $this->valueExists('slug', $slug, $exceptId);
    }

    /** @return array<int, array<int, array{id: int, name: string}>> */
    private function brandsByProduct(?int $productId = null): array
    {
        $sql = 'SELECT pb.product_id, b.id, b.name
                  FROM product_brands pb JOIN brands b ON b.id = pb.brand_id'
            . ($productId !== null ? ' WHERE pb.product_id = ?' : '')
            . ' ORDER BY pb.product_id, pb.sort_order';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($productId !== null ? [$productId] : []);

        $grouped = [];
        foreach ($stmt as $row) {
            $grouped[(int) $row['product_id']][] = ['id' => (int) $row['id'], 'name' => $row['name']];
        }
        return $grouped;
    }
}
