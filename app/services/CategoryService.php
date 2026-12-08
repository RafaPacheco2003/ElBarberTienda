<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Str;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Category;
use App\Repositories\CategoryRepository;
use App\Validators\CategoryValidator;

final class CategoryService
{
    public function __construct(
        private readonly CategoryRepository $categories,
        private readonly CategoryValidator $validator,
        private readonly ImageService $images
    ) {
    }

    public function listPublic(): array
    {
        return array_map(fn (Category $c) => $this->present($c), $this->categories->all(true));
    }

    public function listAll(): array
    {
        return array_map(fn (Category $c) => $this->present($c), $this->categories->all(false));
    }

    public function create(array $input): array
    {
        $id = $this->categories->insert($this->toRow($this->validator->validate($input), null));
        return $this->present($this->findOrFail($id));
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->categories->update($id, $this->toRow($this->validator->validate($input), $id));
        return $this->present($this->findOrFail($id));
    }

    public function delete(int $id): void
    {
        $category = $this->findOrFail($id);
        if ($category->productCount() > 0 || $category->childCount() > 0) {
            throw ValidationException::single('id', 'No se puede eliminar: tiene productos o subcategorías. Puedes ocultarla.');
        }
        $this->categories->delete($id);
        $this->images->delete($category->imageUrl());
    }

    /** @param mixed $ids categorías hermanas (mismo padre) en el nuevo orden */
    public function reorder(mixed $ids): array
    {
        $ids = is_array($ids) ? array_values(array_unique(array_map('intval', $ids))) : [];
        $parents = [];
        foreach ($ids as $id) {
            $parents[$this->findOrFail($id)->parentId() ?? 0] = true;
        }
        if (!$ids || count($parents) !== 1) {
            throw ValidationException::single('ids', 'Solo se pueden ordenar categorías del mismo grupo.');
        }
        $this->categories->reorderGroup($ids);
        return $this->listAll();
    }

    public function uploadImage(int $id, ?array $file): array
    {
        $category = $this->findOrFail($id);
        $this->categories->updateImage($id, $this->images->store($file, 'categories'));
        $this->images->delete($category->imageUrl());
        return $this->present($this->findOrFail($id));
    }

    /** Quita la imagen propia (vuelve a usar la del primer producto si está activado). */
    public function removeImage(int $id): array
    {
        $category = $this->findOrFail($id);
        $this->categories->updateImage($id, null);
        $this->images->delete($category->imageUrl());
        return $this->present($this->findOrFail($id));
    }

    /** Si la imagen propia ya no está en el servidor, se usa la del primer producto (y se avisa en el panel). */
    private function present(Category $category): array
    {
        $data = $category->toArray();
        $data['imageMissing'] = $category->imageUrl() !== null && !$this->images->exists($category->imageUrl());
        if ($data['imageMissing']) {
            $data['displayImageUrl'] = $category->useProductImage() ? $category->productImageUrl() : null;
        }
        return $data;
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
        return [
            'parent_id'         => $data['parentId'],
            'slug'              => Str::uniqueSlug($data['name'], fn (string $s) => $this->categories->slugExists($s, $id)),
            'name'              => $data['name'],
            'use_product_image' => $data['useProductImage'],
            'sort_order'        => $data['sortOrder'] ?? 0,
            'is_active'         => $data['isActive'],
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
