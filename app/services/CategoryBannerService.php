<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\CategoryBanner;
use App\Repositories\CategoryBannerRepository;
use App\Repositories\CategoryRepository;
use App\Validators\CategoryBannerValidator;

/** "Compra por categoría": imagen, título, categoría, tamaño y orden de cada recuadro. */
final class CategoryBannerService
{
    public function __construct(
        private readonly CategoryBannerRepository $banners,
        private readonly CategoryRepository $categories,
        private readonly CategoryBannerValidator $validator,
        private readonly ImageService $images
    ) {
    }

    public function listPublic(): array
    {
        return array_map(static fn (CategoryBanner $b) => $b->toArray(), $this->banners->all(true));
    }

    public function listAll(): array
    {
        return array_map(static fn (CategoryBanner $b) => $b->toArray(), $this->banners->all(false));
    }

    /** Llega como formulario (multipart) porque trae la imagen. */
    public function create(array $input, ?array $file): array
    {
        $row = $this->toRow($this->validator->validate($input));
        $id = $this->banners->insert($this->images->store($file, 'categories'), $row);
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->banners->update($id, $this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    /** Cambia la portada: guarda la nueva y borra la anterior (si la subió el panel). */
    public function replaceImage(int $id, ?array $file): array
    {
        $banner = $this->findOrFail($id);
        $this->banners->updateImage($id, $this->images->store($file, 'categories'));
        $this->images->delete($banner->imageUrl());
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id): void
    {
        $banner = $this->findOrFail($id);
        $this->banners->delete($id);
        $this->images->delete($banner->imageUrl());
    }

    /** @param mixed $ids todos los recuadros en el nuevo orden */
    public function reorder(mixed $ids): array
    {
        $ids = is_array($ids) ? array_map('intval', $ids) : [];
        $current = $this->banners->allIds();
        if (count($ids) !== count($current) || array_diff($current, $ids)) {
            throw ValidationException::single('ids', 'Envía todos los recuadros en el nuevo orden.');
        }
        $this->banners->reorder($ids);
        return $this->listAll();
    }

    private function findOrFail(int $id): CategoryBanner
    {
        return $this->banners->find($id) ?? throw new NotFoundException('El recuadro no existe.');
    }

    private function toRow(array $data): array
    {
        if ($data['categoryId'] !== null && $this->categories->find($data['categoryId']) === null) {
            throw ValidationException::single('categoryId', 'La categoría no existe.');
        }
        return [
            'category_id' => $data['categoryId'],
            'title'       => $data['title'],
            'is_wide'     => $data['isWide'],
            'is_active'   => $data['isActive'],
        ];
    }
}
