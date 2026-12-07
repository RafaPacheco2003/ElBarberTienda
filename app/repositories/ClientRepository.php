<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Repository;
use App\Models\Client;

final class ClientRepository extends Repository
{
    protected const TABLE = 'client_photos';
    protected const COLUMNS = ['caption', 'sort_order', 'is_active'];

    /** @return Client[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE is_active = 1' : '';
        return array_map([Client::class, 'fromRow'], $this->pdo->query('SELECT * FROM client_photos' . $where . ' ORDER BY sort_order, id')->fetchAll());
    }

    public function find(int $id): ?Client
    {
        $stmt = $this->pdo->prepare('SELECT * FROM client_photos WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Client::fromRow($row) : null;
    }

    public function insert(string $imageUrl, array $data): int
    {
        return $this->insertRow($data, ['image_url' => $imageUrl]);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }

    public function updateImage(int $id, string $imageUrl): void
    {
        $this->pdo->prepare('UPDATE client_photos SET image_url = ? WHERE id = ?')->execute([$imageUrl, $id]);
    }
}
