<?php

declare(strict_types=1);

namespace App\Models;

/** Ubicación de la tienda con su mapa de Google Maps. */
final class Location
{
    public function __construct(
        private readonly int $id,
        private readonly string $name,
        private readonly ?string $address,
        private readonly string $mapEmbedUrl,
        private readonly int $sortOrder,
        private readonly bool $isActive
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self((int) $row['id'], $row['name'], $row['address'], $row['map_embed_url'], (int) $row['sort_order'], (bool) $row['is_active']);
    }

    public function toArray(): array
    {
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'address'     => $this->address,
            'mapEmbedUrl' => $this->mapEmbedUrl,
            'sortOrder'   => $this->sortOrder,
            'isActive'    => $this->isActive,
        ];
    }
}
