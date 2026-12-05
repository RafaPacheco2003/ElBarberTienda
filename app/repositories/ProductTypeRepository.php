<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Str;
use PDO;

final class ProductTypeRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array<int, array{id: int, name: string}> */
    public function all(): array
    {
        return array_map(
            static fn (array $r) => ['id' => (int) $r['id'], 'name' => $r['name']],
            $this->pdo->query('SELECT id, name FROM product_types ORDER BY name')->fetchAll()
        );
    }

    /** Devuelve el id del tipo con ese nombre; si no existe lo crea. */
    public function findOrCreate(string $name): int
    {
        $stmt = $this->pdo->prepare('SELECT id FROM product_types WHERE name = ?');
        $stmt->execute([$name]);
        $id = $stmt->fetchColumn();
        if ($id !== false) {
            return (int) $id;
        }
        $slug = Str::uniqueSlug($name, function (string $slug): bool {
            $check = $this->pdo->prepare('SELECT COUNT(*) FROM product_types WHERE slug = ?');
            $check->execute([$slug]);
            return (int) $check->fetchColumn() > 0;
        });
        $this->pdo->prepare('INSERT INTO product_types (slug, name) VALUES (?, ?)')->execute([$slug, $name]);
        return (int) $this->pdo->lastInsertId();
    }
}
