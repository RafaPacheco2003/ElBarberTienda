<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Str;
use App\Core\Transaction;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\ProductType;
use App\Repositories\ProductTypeRepository;
use App\Validators\ProductTypeValidator;

/** Tipos de producto (filtro "Tipo" de la tienda): crear, renombrar, unir y eliminar. */
final class ProductTypeService
{
    public function __construct(
        private readonly ProductTypeRepository $types,
        private readonly ProductTypeValidator $validator,
        private readonly Transaction $transaction
    ) {
    }

    public function listAll(): array
    {
        return array_map(static fn (ProductType $t) => $t->toArray(), $this->types->allWithCounts());
    }

    public function create(array $input): array
    {
        $id = $this->types->insert($this->toRow($this->validator->validate($input), null));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->types->update($id, $this->toRow($this->validator->validate($input), $id));
        return $this->findOrFail($id)->toArray();
    }

    /**
     * Elimina un tipo. Si tiene productos hay que decir qué hacer con ellos:
     * $moveTo = id de otro tipo (se pasan ahí) o "none" (se quedan sin tipo).
     */
    public function delete(int $id, ?string $moveTo): void
    {
        $type = $this->findOrFail($id);
        $target = null;
        if ($type->productCount() > 0) {
            if ($moveTo === null || $moveTo === '') {
                $count = $type->productCount() === 1 ? '1 producto' : "{$type->productCount()} productos";
                throw ValidationException::single('moveTo', "“{$type->name()}” tiene {$count}: elige a qué tipo pasarlos o déjalos sin tipo.");
            }
            if ($moveTo !== 'none') {
                $target = (int) $moveTo;
                if ($target === $id || $this->types->find($target) === null) {
                    throw ValidationException::single('moveTo', 'Elige otro tipo que exista.');
                }
            }
        }
        $this->transaction->run(function () use ($id, $target): void {
            $this->types->moveProducts($id, $target);
            $this->types->delete($id);
        });
    }

    private function findOrFail(int $id): ProductType
    {
        return $this->types->find($id) ?? throw new NotFoundException('El tipo no existe.');
    }

    private function toRow(array $data, ?int $id): array
    {
        if ($this->types->nameExists($data['name'], $id)) {
            throw ValidationException::single('name', 'Ya existe un tipo con ese nombre.');
        }
        return [
            'name' => $data['name'],
            'slug' => Str::uniqueSlug($data['name'], fn (string $s) => $this->types->slugExists($s, $id)),
        ];
    }
}
