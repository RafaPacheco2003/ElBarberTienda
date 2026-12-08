<?php

declare(strict_types=1);

namespace App\Models;

final class Category
{
    public function __construct(
        private readonly int $id,
        private readonly ?int $parentId,
        private readonly string $slug,
        private readonly string $name,
        private readonly ?string $imageUrl,
        private readonly bool $useProductImage,
        private readonly ?string $productImageUrl,
        private readonly int $sortOrder,
        private readonly bool $isActive,
        private readonly int $productCount,
        private readonly int $totalProducts,
        private readonly int $childCount
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['parent_id'] !== null ? (int) $row['parent_id'] : null,
            $row['slug'],
            $row['name'],
            $row['image_url'],
            (bool) $row['use_product_image'],
            $row['product_image_url'],
            (int) $row['sort_order'],
            (bool) $row['is_active'],
            (int) $row['product_count'],
            (int) $row['total_products'],
            (int) $row['child_count']
        );
    }

    public function parentId(): ?int
    {
        return $this->parentId;
    }

    public function imageUrl(): ?string
    {
        return $this->imageUrl;
    }

    public function productImageUrl(): ?string
    {
        return $this->productImageUrl;
    }

    public function useProductImage(): bool
    {
        return $this->useProductImage;
    }

    public function productCount(): int
    {
        return $this->productCount;
    }

    public function childCount(): int
    {
        return $this->childCount;
    }

    /** Imagen a mostrar: la propia; si no hay y está permitido, la foto del primer producto. */
    public function displayImageUrl(): ?string
    {
        return $this->imageUrl ?? ($this->useProductImage ? $this->productImageUrl : null);
    }

    public function toArray(): array
    {
        return [
            'id'              => $this->id,
            'parentId'        => $this->parentId,
            'slug'            => $this->slug,
            'name'            => $this->name,
            'imageUrl'        => $this->imageUrl,
            'useProductImage' => $this->useProductImage,
            'displayImageUrl' => $this->displayImageUrl(),
            'sortOrder'       => $this->sortOrder,
            'isActive'        => $this->isActive,
            'productCount'    => $this->productCount,
            'totalProducts'   => $this->totalProducts,
        ];
    }
}
