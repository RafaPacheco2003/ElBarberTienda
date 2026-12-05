<?php

declare(strict_types=1);

namespace App\Models;

/** Foto de la sección "Nuestros clientes". */
final class Client
{
    public function __construct(
        private readonly int $id,
        private readonly string $imageUrl,
        private readonly ?string $caption,
        private readonly int $sortOrder,
        private readonly bool $isActive
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self((int) $row['id'], $row['image_url'], $row['caption'], (int) $row['sort_order'], (bool) $row['is_active']);
    }

    public function imageUrl(): string
    {
        return $this->imageUrl;
    }

    public function toArray(): array
    {
        return [
            'id'        => $this->id,
            'imageUrl'  => $this->imageUrl,
            'caption'   => $this->caption,
            'sortOrder' => $this->sortOrder,
            'isActive'  => $this->isActive,
        ];
    }
}
