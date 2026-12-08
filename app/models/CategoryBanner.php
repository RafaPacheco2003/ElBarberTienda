<?php

declare(strict_types=1);

namespace App\Models;

/** Un recuadro de "Compra por categoría" en la portada. categoryId null = todos los productos. */
final class CategoryBanner
{
    public function __construct(
        private readonly int $id,
        private readonly ?int $categoryId,
        private readonly string $title,
        private readonly string $imageUrl,
        private readonly bool $isWide,
        private readonly int $sortOrder,
        private readonly bool $isActive
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['category_id'] !== null ? (int) $row['category_id'] : null,
            $row['title'],
            $row['image_url'],
            (bool) $row['is_wide'],
            (int) $row['sort_order'],
            (bool) $row['is_active']
        );
    }

    public function imageUrl(): string
    {
        return $this->imageUrl;
    }

    public function toArray(): array
    {
        return [
            'id'         => $this->id,
            'categoryId' => $this->categoryId,
            'title'      => $this->title,
            'imageUrl'   => $this->imageUrl,
            'isWide'     => $this->isWide,
            'sortOrder'  => $this->sortOrder,
            'isActive'   => $this->isActive,
        ];
    }
}
