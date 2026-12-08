<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Str;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Brand;
use App\Repositories\BrandRepository;
use App\Validators\BrandValidator;

final class BrandService
{
    public function __construct(
        private readonly BrandRepository $brands,
        private readonly BrandValidator $validator,
        private readonly ImageService $images
    ) {
    }

    public function listPublic(): array
    {
        return array_map(fn (Brand $b) => $this->present($b), $this->brands->all(true));
    }

    public function listAll(): array
    {
        return array_map(fn (Brand $b) => $this->present($b), $this->brands->all(false));
    }

    public function create(array $input): array
    {
        $id = $this->brands->insert($this->toRow($this->validator->validate($input), null));
        return $this->present($this->findOrFail($id));
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->brands->update($id, $this->toRow($this->validator->validate($input), $id));
        return $this->present($this->findOrFail($id));
    }

    public function uploadLogo(int $id, ?array $file): array
    {
        $brand = $this->findOrFail($id);
        $this->brands->updateLogo($id, $this->images->store($file, 'brands'));
        $this->images->delete($brand->logoUrl());
        return $this->present($this->findOrFail($id));
    }

    public function delete(int $id): void
    {
        $brand = $this->findOrFail($id);
        if ($brand->productCount() > 0) {
            throw ValidationException::single('id', 'No se puede eliminar: hay productos de esta marca. Puedes ocultarla.');
        }
        $this->brands->delete($id);
        $this->images->delete($brand->logoUrl());
    }

    /** Si el logo ya no está en el servidor, no se manda (la tienda no muestra un hueco) y el panel avisa. */
    private function present(Brand $brand): array
    {
        $data = $brand->toArray();
        $data['logoMissing'] = $brand->logoUrl() !== null && !$this->images->exists($brand->logoUrl());
        if ($data['logoMissing']) {
            $data['logoUrl'] = null;
        }
        return $data;
    }

    private function findOrFail(int $id): Brand
    {
        return $this->brands->find($id) ?? throw new NotFoundException('La marca no existe.');
    }

    private function toRow(array $data, ?int $id): array
    {
        if ($this->brands->nameExists($data['name'], $id)) {
            throw ValidationException::single('name', 'Ya existe una marca con ese nombre.');
        }
        return [
            'slug'            => Str::uniqueSlug($data['name'], fn (string $s) => $this->brands->slugExists($s, $id)),
            'name'            => $data['name'],
            'logo_needs_bg'   => $data['logoNeedsBg'],
            'show_in_marquee' => $data['showInMarquee'],
            'sort_order'      => $data['sortOrder'] ?? 0,
            'is_active'       => $data['isActive'],
        ];
    }
}
