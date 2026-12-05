<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Str;
use App\Core\Transaction;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Product;
use App\Repositories\BrandRepository;
use App\Repositories\CategoryRepository;
use App\Repositories\ProductImageRepository;
use App\Repositories\ProductRepository;
use App\Repositories\ProductTypeRepository;
use App\Validators\ProductValidator;

final class ProductService
{
    public function __construct(
        private readonly ProductRepository $products,
        private readonly ProductImageRepository $images,
        private readonly ProductTypeRepository $types,
        private readonly CategoryRepository $categories,
        private readonly BrandRepository $brands,
        private readonly ProductValidator $validator,
        private readonly ImageService $imageService,
        private readonly Transaction $transaction
    ) {
    }

    /** Productos visibles en la tienda. */
    public function listPublic(): array
    {
        return $this->toArrays($this->products->all(true));
    }

    /** Todos los productos, incluidos los ocultos (panel). */
    public function listAll(): array
    {
        return $this->toArrays($this->products->all(false));
    }

    public function get(int $id): array
    {
        return $this->findOrFail($id)->toArray();
    }

    public function types(): array
    {
        return $this->types->all();
    }

    public function create(array $input, ?int $userId): array
    {
        $data = $this->validator->validate($input);
        $id = $this->transaction->run(function () use ($data, $userId): int {
            $id = $this->products->insert($this->toRow($data, null), $userId);
            $this->products->syncBrands($id, $data['brandIds']);
            return $id;
        });
        return $this->get($id);
    }

    public function update(int $id, array $input, ?int $userId): array
    {
        $this->findOrFail($id);
        $data = $this->validator->validate($input);
        $this->transaction->run(function () use ($id, $data, $userId): void {
            $this->products->update($id, $this->toRow($data, $id), $userId);
            $this->products->syncBrands($id, $data['brandIds']);
        });
        return $this->get($id);
    }

    public function delete(int $id): void
    {
        $product = $this->findOrFail($id);
        $this->products->delete($id);
        foreach ($product->images() as $image) {
            $this->imageService->delete($image->url());
        }
    }

    public function addImage(int $id, ?array $file): array
    {
        $product = $this->get($id);
        $url = $this->imageService->store($file, 'products');
        $this->images->insert($id, $url, $product['name']);
        return $this->get($id);
    }

    public function deleteImage(int $id, int $imageId): array
    {
        $image = $this->images->find($id, $imageId) ?? throw new NotFoundException('La foto no existe.');
        $this->images->delete($imageId);
        $this->imageService->delete($image->url());
        return $this->get($id);
    }

    /** @param mixed $imageIds ids de las fotos en el nuevo orden; la primera queda como principal */
    public function reorderImages(int $id, mixed $imageIds): array
    {
        $current = array_map(static fn ($i) => $i->id(), $this->findOrFail($id)->images());
        $ids = is_array($imageIds) ? array_map('intval', $imageIds) : [];
        if (count($ids) !== count($current) || array_diff($current, $ids)) {
            throw ValidationException::single('imageIds', 'Envía todas las fotos del producto en el nuevo orden.');
        }
        $this->images->reorder($id, $ids);
        return $this->get($id);
    }

    private function findOrFail(int $id): Product
    {
        return $this->products->find($id) ?? throw new NotFoundException('El producto no existe.');
    }

    /** Reglas de negocio y conversión de los datos validados a columnas de la tabla. */
    private function toRow(array $data, ?int $exceptId): array
    {
        $category = $this->categories->find($data['categoryId']);
        if ($category === null) {
            throw ValidationException::single('categoryId', 'La categoría no existe.');
        }
        if ($category->childCount() > 0) {
            throw ValidationException::single('categoryId', 'Elige una subcategoría, no la categoría que las agrupa.');
        }
        if (count($this->brands->existingIds($data['brandIds'])) !== count($data['brandIds'])) {
            throw ValidationException::single('brandIds', 'Alguna de las marcas no existe.');
        }

        return [
            'category_id'      => $data['categoryId'],
            'product_type_id'  => $data['type'] !== null ? $this->types->findOrCreate($data['type']) : null,
            'slug'             => Str::uniqueSlug($data['name'], fn (string $s) => $this->products->slugExists($s, $exceptId)),
            'name'             => $data['name'],
            'description'      => $data['description'],
            'price'            => $data['price'],
            'compare_at_price' => $data['compareAtPrice'],
            'is_featured'      => $data['isFeatured'],
            'is_active'        => $data['isActive'],
        ];
    }

    private function toArrays(array $products): array
    {
        return array_map(static fn (Product $p) => $p->toArray(), $products);
    }
}
