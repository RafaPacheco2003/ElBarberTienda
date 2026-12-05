<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Str;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Category;
use App\Models\CategoryBanner;
use App\Repositories\BrandRepository;
use App\Repositories\CategoryRepository;
use App\Validators\CategoryValidator;

final class CategoryService
{
    public function __construct(
        private readonly CategoryRepository $categories,
        private readonly BrandRepository $brands,
        private readonly CategoryValidator $validator
    ) {
    }

    public function listPublic(): array
    {
        return array_map(static fn (Category $c) => $c->toArray(), $this->categories->all(true));
    }

    public function listAll(): array
    {
        return array_map(static fn (Category $c) => $c->toArray(), $this->categories->all(false));
    }

    public function banners(): array
    {
        return array_map(static fn (CategoryBanner $b) => $b->toArray(), $this->categories->banners(true));
    }

    public function create(array $input): array
    {
        $id = $this->categories->insert($this->toRow($this->validator->validate($input), null));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->categories->update($id, $this->toRow($this->validator->validate($input), $id));
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id): void
    {
        $category = $this->findOrFail($id);
        if ($category->productCount() > 0 || $category->childCount() > 0) {
            throw ValidationException::single('id', 'No se puede eliminar: tiene productos o subcategorías. Puedes ocultarla.');
        }
        $this->categories->delete($id);
    }

    private function findOrFail(int $id): Category
    {
        return $this->categories->find($id) ?? throw new NotFoundException('La categoría no existe.');
    }

    private function toRow(array $data, ?int $id): array
    {
        if ($this->categories->nameExists($data['name'], $id)) {
            throw ValidationException::single('name', 'Ya existe una categoría con ese nombre.');
        }
        if ($data['parentId'] !== null) {
            $this->assertValidParent($data['parentId'], $id);
        }
        if ($data['brandId'] !== null && $this->brands->find($data['brandId']) === null) {
            throw ValidationException::single('brandId', 'La marca no existe.');
        }

        return [
            'parent_id'  => $data['parentId'],
            'brand_id'   => $data['brandId'],
            'slug'       => Str::uniqueSlug($data['name'], fn (string $s) => $this->categories->slugExists($s, $id)),
            'name'       => $data['name'],
            'sort_order' => $data['sortOrder'] ?? 0,
            'is_active'  => $data['isActive'],
        ];
    }

    /** Solo dos niveles: la categoría padre debe ser principal y no puede ser ella misma. */
    private function assertValidParent(int $parentId, ?int $id): void
    {
        $parent = $this->categories->find($parentId);
        if ($parent === null || $parentId === $id || $parent->parentId() !== null) {
            throw ValidationException::single('parentId', 'La categoría padre debe ser una categoría principal distinta.');
        }
        if ($parent->productCount() > 0) {
            throw ValidationException::single('parentId', 'La categoría padre no puede tener productos propios.');
        }
        if ($id !== null && $this->findOrFail($id)->childCount() > 0) {
            throw ValidationException::single('parentId', 'Esta categoría tiene subcategorías; no puede tener padre.');
        }
    }
}
