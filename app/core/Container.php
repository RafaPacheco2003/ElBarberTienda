<?php

declare(strict_types=1);

namespace App\Core;

use Closure;
use ReflectionClass;
use ReflectionNamedType;
use RuntimeException;

/**
 * Contenedor mínimo de dependencias.
 * Crea cada clase leyendo los tipos de su constructor (inyección por constructor)
 * y reutiliza la misma instancia durante la petición.
 */
final class Container
{
    /** @var array<string, object> */
    private array $instances = [];

    /** @var array<string, Closure> */
    private array $factories = [];

    public function instance(string $id, object $object): void
    {
        $this->instances[$id] = $object;
    }

    public function singleton(string $id, Closure $factory): void
    {
        $this->factories[$id] = $factory;
    }

    public function get(string $id): object
    {
        if (isset($this->instances[$id])) {
            return $this->instances[$id];
        }
        $object = isset($this->factories[$id]) ? ($this->factories[$id])($this) : $this->build($id);
        return $this->instances[$id] = $object;
    }

    private function build(string $class): object
    {
        if (!class_exists($class)) {
            throw new RuntimeException("No existe la clase {$class}.");
        }
        $constructor = (new ReflectionClass($class))->getConstructor();
        if ($constructor === null) {
            return new $class();
        }
        $arguments = [];
        foreach ($constructor->getParameters() as $parameter) {
            $type = $parameter->getType();
            if (!$type instanceof ReflectionNamedType || $type->isBuiltin()) {
                throw new RuntimeException("No se puede resolver \${$parameter->getName()} de {$class}.");
            }
            $arguments[] = $this->get($type->getName());
        }
        return new $class(...$arguments);
    }
}
