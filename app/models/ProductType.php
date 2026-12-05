<?php

declare(strict_types=1);

namespace App\Models;

final class ProductType
{
    public function __construct(
        private readonly int $id,
        private readonly string $slug,
        private readonly string $name,
        private readonly int $productCount
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self((int) $row['id'], $row['slug'], $row['name'], (int) ($row['product_count'] ?? 0));
    }

    public function name(): string
    {
        return $this->name;
    }

    public function productCount(): int
    {
        return $this->productCount;
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'slug' => $this->slug, 'name' => $this->name, 'productCount' => $this->productCount];
    }
}
