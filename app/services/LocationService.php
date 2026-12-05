<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Models\Location;
use App\Repositories\LocationRepository;
use App\Validators\LocationValidator;

final class LocationService
{
    public function __construct(
        private readonly LocationRepository $locations,
        private readonly LocationValidator $validator
    ) {
    }

    public function listPublic(): array
    {
        return array_map(static fn (Location $l) => $l->toArray(), $this->locations->all(true));
    }

    public function listAll(): array
    {
        return array_map(static fn (Location $l) => $l->toArray(), $this->locations->all(false));
    }

    public function create(array $input): array
    {
        $id = $this->locations->insert($this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->locations->update($id, $this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id): void
    {
        $this->findOrFail($id);
        $this->locations->delete($id);
    }

    private function findOrFail(int $id): Location
    {
        return $this->locations->find($id) ?? throw new NotFoundException('La ubicación no existe.');
    }

    private function toRow(array $data): array
    {
        return [
            'name'          => $data['name'],
            'address'       => $data['address'],
            'map_embed_url' => $data['map'],
            'sort_order'    => $data['sortOrder'] ?? 0,
            'is_active'     => $data['isActive'],
        ];
    }
}
