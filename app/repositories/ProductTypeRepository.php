<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Repository;
use App\Core\Str;
use App\Models\ProductType;

final class ProductTypeRepository extends Repository
{
    protected const TABLE = 'product_types';
    protected const COLUMNS = ['slug', 'name'];

    private const SELECT =
        'SELECT t.*, (SELECT COUNT(*) FROM products p WHERE p.product_type_id = t.id) AS product_count FROM product_types t';

    /** @return array<int, array{id: int, name: string}> lista simple (tienda y editor de productos) */
    public function all(): array
    {
        return array_map(
            static fn (array $r) => ['id' => (int) $r['id'], 'name' => $r['name']],
            $this->pdo->query('SELECT id, name FROM product_types ORDER BY name')->fetchAll()
        );
    }

    /** @return ProductType[] con cuántos productos tiene cada tipo (panel) */
    public function allWithCounts(): array
    {
        return array_map([ProductType::class, 'fromRow'], $this->pdo->query(self::SELECT . ' ORDER BY t.name')->fetchAll());
    }

    public function find(int $id): ?ProductType
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE t.id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? ProductType::fromRow($row) : null;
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

    /** Pasa los productos de un tipo a otro (o los deja sin tipo con $toId = null). */
    public function moveProducts(int $fromId, ?int $toId): void
    {
        $this->pdo->prepare('UPDATE products SET product_type_id = ? WHERE product_type_id = ?')->execute([$toId, $fromId]);
    }

    /** Devuelve el id del tipo con ese nombre; si no existe lo crea (lo usa el editor de productos). */
    public function findOrCreate(string $name): int
    {
        $stmt = $this->pdo->prepare('SELECT id FROM product_types WHERE name = ?');
        $stmt->execute([$name]);
        $id = $stmt->fetchColumn();
        if ($id !== false) {
            return (int) $id;
        }
        return $this->insert(['name' => $name, 'slug' => Str::uniqueSlug($name, fn (string $s) => $this->slugExists($s))]);
    }
}
