<?php

declare(strict_types=1);

namespace App\Core;

use App\Exceptions\ValidationException;

/**
 * Base para los validadores: reglas reutilizables que acumulan errores
 * y devuelven solo los datos limpios. Si hay errores lanza ValidationException (fail fast).
 */
abstract class Validator
{
    private array $data = [];
    private array $errors = [];
    private array $clean = [];

    /** Valida $data y devuelve los campos limpios. */
    public function validate(array $data): array
    {
        $this->data = $data;
        $this->errors = [];
        $this->clean = [];
        $this->rules();
        if ($this->errors) {
            throw new ValidationException($this->errors);
        }
        return $this->clean;
    }

    abstract protected function rules(): void;

    protected function string(string $field, bool $required, int $max = 255): void
    {
        $value = $this->data[$field] ?? null;
        $value = is_string($value) || is_numeric($value) ? trim((string) $value) : null;
        if ($value === null || $value === '') {
            $required ? $this->fail($field, 'Es obligatorio.') : $this->clean[$field] = null;
            return;
        }
        if (mb_strlen($value) > $max) {
            $this->fail($field, "Máximo {$max} caracteres.");
            return;
        }
        $this->clean[$field] = $value;
    }

    protected function number(string $field, bool $required, float $min = 0): void
    {
        $value = $this->data[$field] ?? null;
        if ($value === null || $value === '') {
            $required ? $this->fail($field, 'Es obligatorio.') : $this->clean[$field] = null;
            return;
        }
        if (!is_numeric($value) || (float) $value < $min) {
            $this->fail($field, "Debe ser un número mayor o igual a {$min}.");
            return;
        }
        $this->clean[$field] = (float) $value;
    }

    protected function integer(string $field, bool $required): void
    {
        $value = $this->data[$field] ?? null;
        if ($value === null || $value === '') {
            $required ? $this->fail($field, 'Es obligatorio.') : $this->clean[$field] = null;
            return;
        }
        if (filter_var($value, FILTER_VALIDATE_INT) === false) {
            $this->fail($field, 'Debe ser un número entero.');
            return;
        }
        $this->clean[$field] = (int) $value;
    }

    protected function boolean(string $field, bool $default = false): void
    {
        $value = $this->data[$field] ?? $default;
        $this->clean[$field] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    /** Color "#rrggbb" (vacío = NULL). */
    protected function hexColor(string $field): void
    {
        $value = trim((string) ($this->data[$field] ?? ''));
        if ($value === '') {
            $this->clean[$field] = null;
            return;
        }
        if (!preg_match('/^#[0-9a-fA-F]{6}$/', $value)) {
            $this->fail($field, 'Color inválido (usa el formato #rrggbb).');
            return;
        }
        $this->clean[$field] = strtolower($value);
    }

    protected function intRange(string $field, int $min, int $max, int $default): void
    {
        $value = $this->data[$field] ?? $default;
        if (filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => $min, 'max_range' => $max]]) === false) {
            $this->fail($field, "Debe ser un número entre {$min} y {$max}.");
            return;
        }
        $this->clean[$field] = (int) $value;
    }

    protected function in(string $field, array $allowed, string $default): void
    {
        $value = $this->data[$field] ?? $default;
        if (!in_array($value, $allowed, true)) {
            $this->fail($field, 'Valor no permitido: ' . implode(', ', $allowed) . '.');
            return;
        }
        $this->clean[$field] = $value;
    }

    /** Lista de ids enteros positivos, sin repetir y en el mismo orden. */
    protected function idList(string $field): void
    {
        $value = $this->data[$field] ?? [];
        if (!is_array($value)) {
            $this->fail($field, 'Debe ser una lista.');
            return;
        }
        $ids = [];
        foreach ($value as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) === false) {
                $this->fail($field, 'Contiene ids inválidos.');
                return;
            }
            $ids[] = (int) $id;
        }
        $this->clean[$field] = array_values(array_unique($ids));
    }

    protected function fail(string $field, string $message): void
    {
        $this->errors[$field] = $message;
    }

    /** Reemplaza un valor ya validado (por ejemplo, después de limpiarlo). */
    protected function set(string $field, mixed $value): void
    {
        $this->clean[$field] = $value;
    }

    protected function hasError(string $field): bool
    {
        return isset($this->errors[$field]);
    }

    /** Valor tal como llegó (sin validar), para reglas compuestas como listas u objetos. */
    protected function raw(string $field): mixed
    {
        return $this->data[$field] ?? null;
    }

    protected function value(string $field): mixed
    {
        return $this->clean[$field] ?? null;
    }
}
