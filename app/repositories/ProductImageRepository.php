<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\ProductImage;
use PDO;

final class ProductImageRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<int, ProductImage[]> id de producto → fotos en orden */
    public function allGroupedByProduct(): array
    {
        $grouped = [];
        foreach ($this->pdo->query('SELECT * FROM product_images ORDER BY product_id, sort_order, id') as $row) {
            $grouped[(int) $row['product_id']][] = ProductImage::fromRow($row);
        }
        return $grouped;
    }

    /** @return ProductImage[] */
    public function findByProduct(int $productId): array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order, id');
        $stmt->execute([$productId]);
        return array_map([ProductImage::class, 'fromRow'], $stmt->fetchAll());
    }

    public function find(int $productId, int $imageId): ?ProductImage
    {
        $stmt = $this->pdo->prepare('SELECT * FROM product_images WHERE id = ? AND product_id = ?');
        $stmt->execute([$imageId, $productId]);
        $row = $stmt->fetch();
        return $row ? ProductImage::fromRow($row) : null;
    }

    public function insert(int $productId, string $url, ?string $alt): int
    {
        $this->pdo->prepare(
            'INSERT INTO product_images (product_id, url, alt, sort_order)
             SELECT ?, ?, ?, COALESCE(MAX(sort_order) + 1, 0) FROM product_images WHERE product_id = ?'
        )->execute([$productId, $url, $alt, $productId]);
        return (int) $this->pdo->lastInsertId();
    }

    public function delete(int $imageId): void
    {
        $this->pdo->prepare('DELETE FROM product_images WHERE id = ?')->execute([$imageId]);
    }

    /** @param int[] $imageIds en el nuevo orden (la primera queda como principal) */
    public function reorder(int $productId, array $imageIds): void
    {
        $stmt = $this->pdo->prepare('UPDATE product_images SET sort_order = ? WHERE id = ? AND product_id = ?');
        foreach (array_values($imageIds) as $order => $id) {
            $stmt->execute([$order, $id, $productId]);
        }
    }
}
