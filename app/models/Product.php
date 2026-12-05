<?php

declare(strict_types=1);

namespace App\Models;

final class Product
{
    /**
     * @param array<int, array{id: int, name: string}> $brands en orden (la primera es la principal)
     * @param ProductImage[] $images en orden (la primera es la principal)
     */
    public function __construct(
        private readonly int $id,
        private readonly string $slug,
        private readonly string $name,
        private readonly ?string $description,
        private readonly ?float $price,
        private readonly ?float $compareAtPrice,
        private readonly bool $isFeatured,
        private readonly bool $isActive,
        private readonly int $sortOrder,
        private readonly array $category,
        private readonly ?array $type,
        private readonly array $brands,
        private readonly array $images,
        private readonly string $createdAt,
        private readonly string $updatedAt
    ) {
    }

    public static function fromRow(array $row, array $brands, array $images): self
    {
        return new self(
            (int) $row['id'],
            $row['slug'],
            $row['name'],
            $row['description'],
            $row['price'] !== null ? (float) $row['price'] : null,
            $row['compare_at_price'] !== null ? (float) $row['compare_at_price'] : null,
            (bool) $row['is_featured'],
            (bool) $row['is_active'],
            (int) $row['sort_order'],
            ['id' => (int) $row['category_id'], 'name' => $row['category_name']],
            $row['product_type_id'] !== null ? ['id' => (int) $row['product_type_id'], 'name' => $row['type_name']] : null,
            $brands,
            $images,
            $row['created_at'],
            $row['updated_at']
        );
    }

    public function id(): int
    {
        return $this->id;
    }

    /** @return ProductImage[] */
    public function images(): array
    {
        return $this->images;
    }

    public function toArray(): array
    {
        return [
            'id'             => $this->id,
            'slug'           => $this->slug,
            'name'           => $this->name,
            'description'    => $this->description,
            'price'          => $this->price,
            'compareAtPrice' => $this->compareAtPrice,
            'isFeatured'     => $this->isFeatured,
            'isActive'       => $this->isActive,
            'sortOrder'      => $this->sortOrder,
            'category'       => $this->category,
            'type'           => $this->type,
            'brands'         => $this->brands,
            'images'         => array_map(static fn (ProductImage $i) => $i->toArray(), $this->images),
            'createdAt'      => $this->createdAt,
            'updatedAt'      => $this->updatedAt,
        ];
    }
}
