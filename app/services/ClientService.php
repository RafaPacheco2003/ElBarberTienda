<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Models\Client;
use App\Repositories\ClientRepository;
use App\Validators\ClientValidator;

final class ClientService
{
    public function __construct(
        private readonly ClientRepository $clients,
        private readonly ClientValidator $validator,
        private readonly ImageService $images
    ) {
    }

    public function listPublic(): array
    {
        return array_map(static fn (Client $c) => $c->toArray(), $this->clients->all(true));
    }

    public function listAll(): array
    {
        return array_map(static fn (Client $c) => $c->toArray(), $this->clients->all(false));
    }

    public function create(array $input, ?array $file): array
    {
        $data = $this->validator->validate($input);
        $id = $this->clients->insert($this->images->store($file, 'clients'), $this->toRow($data));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->clients->update($id, $this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id): void
    {
        $client = $this->findOrFail($id);
        $this->clients->delete($id);
        $this->images->delete($client->imageUrl());
    }

    private function findOrFail(int $id): Client
    {
        return $this->clients->find($id) ?? throw new NotFoundException('La foto no existe.');
    }

    private function toRow(array $data): array
    {
        return ['caption' => $data['caption'], 'sort_order' => $data['sortOrder'] ?? 0, 'is_active' => $data['isActive']];
    }
}
