<?php

declare(strict_types=1);

namespace App\Models;

final class Category
{
    public function __construct(
        private readonly int $id,
        private readonly ?int $parentId,
        private readonly ?int $brandId,
        private readonly string $slug,
        private readonly string $name,
        private readonly int $sortOrder,
        private readonly bool $isActive,
        private readonly int $productCount,
        private readonly int $childCount
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
            $row['brand_id'] !== null ? (int) $row['brand_id'] : null,
            $row['slug'],
            $row['name'],
            (int) $row['sort_order'],
            (bool) $row['is_active'],
            (int) $row['product_count'],
            (int) $row['child_count']
        );
    }

    public function parentId(): ?int
    {
        return $this->parentId;
    }

    public function productCount(): int
    {
        return $this->productCount;
    }

    public function childCount(): int
    {
        return $this->childCount;
    }

    public function toArray(): array
    {
        return [
            'id'           => $this->id,
            'parentId'     => $this->parentId,
            'brandId'      => $this->brandId,
            'slug'         => $this->slug,
            'name'         => $this->name,
            'sortOrder'    => $this->sortOrder,
            'isActive'     => $this->isActive,
            'productCount' => $this->productCount,
        ];
    }
}
