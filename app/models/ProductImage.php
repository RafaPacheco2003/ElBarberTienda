<?php

declare(strict_types=1);

namespace App\Models;

final class ProductImage
{
    public function __construct(
        private readonly int $id,
        private readonly int $productId,
        private readonly string $url,
        private readonly ?string $alt,
        private readonly int $sortOrder
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self((int) $row['id'], (int) $row['product_id'], $row['url'], $row['alt'], (int) $row['sort_order']);
    }

    public function id(): int
    {
        return $this->id;
    }

    public function productId(): int
    {
        return $this->productId;
    }

    public function url(): string
    {
        return $this->url;
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'url' => $this->url, 'alt' => $this->alt, 'sortOrder' => $this->sortOrder];
    }
}
