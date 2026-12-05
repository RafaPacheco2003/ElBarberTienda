<?php

declare(strict_types=1);

namespace App\Models;

final class Brand
{
    public function __construct(
        private readonly int $id,
        private readonly string $slug,
        private readonly string $name,
        private readonly ?string $logoUrl,
        private readonly bool $logoNeedsBg,
        private readonly bool $showInMarquee,
        private readonly int $sortOrder,
        private readonly bool $isActive,
        private readonly int $productCount
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['slug'],
            $row['name'],
            $row['logo_url'],
            (bool) $row['logo_needs_bg'],
            (bool) $row['show_in_marquee'],
            (int) $row['sort_order'],
            (bool) $row['is_active'],
            (int) $row['product_count']
        );
    }

    public function logoUrl(): ?string
    {
        return $this->logoUrl;
    }

    public function productCount(): int
    {
        return $this->productCount;
    }

    public function toArray(): array
    {
        return [
            'id'            => $this->id,
            'slug'          => $this->slug,
            'name'          => $this->name,
            'logoUrl'       => $this->logoUrl,
            'logoNeedsBg'   => $this->logoNeedsBg,
            'showInMarquee' => $this->showInMarquee,
            'sortOrder'     => $this->sortOrder,
            'isActive'      => $this->isActive,
            'productCount'  => $this->productCount,
        ];
    }
}
