<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Theme;
use App\Repositories\SettingRepository;
use App\Repositories\ThemeRepository;
use App\Validators\ThemeValidator;

/** Temas de colores. El original no se puede editar ni eliminar. */
final class ThemeService
{
    private const ACTIVE_KEY = 'active_theme_id';

    public function __construct(
        private readonly ThemeRepository $themes,
        private readonly SettingRepository $settings,
        private readonly ThemeValidator $validator
    ) {
    }

    public function list(): array
    {
        return array_map(static fn (Theme $t) => $t->toArray(), $this->themes->all());
    }

    /** Tema que usa la tienda (si el guardado ya no existe, el original). */
    public function active(): ?Theme
    {
        $id = (int) ($this->settings->all()[self::ACTIVE_KEY] ?? 0);
        return ($id ? $this->themes->find($id) : null) ?? $this->themes->findDefault();
    }

    public function create(array $input): array
    {
        $id = $this->themes->insert($this->toRow($this->validator->validate($input), null));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->assertEditable($this->findOrFail($id));
        $this->themes->update($id, $this->toRow($this->validator->validate($input), $id));
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id, ?int $userId): void
    {
        $theme = $this->findOrFail($id);
        $this->assertEditable($theme);
        if ($this->active()?->id() === $id) {
            $this->settings->set(self::ACTIVE_KEY, (string) $this->themes->findDefault()->id(), $userId);
        }
        $this->themes->delete($id);
    }

    public function activate(int $id, ?int $userId): array
    {
        $this->settings->set(self::ACTIVE_KEY, (string) $this->findOrFail($id)->id(), $userId);
        return $this->findOrFail($id)->toArray();
    }

    private function findOrFail(int $id): Theme
    {
        return $this->themes->find($id) ?? throw new NotFoundException('El tema no existe.');
    }

    private function assertEditable(Theme $theme): void
    {
        if ($theme->isDefault()) {
            throw ValidationException::single('id', 'El tema original no se puede modificar ni eliminar. Duplícalo para hacer cambios.');
        }
    }

    private function toRow(array $data, ?int $id): array
    {
        if ($this->themes->nameExists($data['name'], $id)) {
            throw ValidationException::single('name', 'Ya existe un tema con ese nombre.');
        }
        $row = ['name' => $data['name']];
        foreach (ThemeValidator::COLORS as $field => $column) {
            $row[$column] = $data[$field];
        }
        return $row;
    }
}
