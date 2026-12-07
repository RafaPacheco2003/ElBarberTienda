<?php

declare(strict_types=1);

/** Roles, permisos y el primer usuario administrador. */
final class AccessSeeder
{
    private const PERMISSIONS = [
        ['products.view', 'Ver productos', 'productos'],
        ['products.create', 'Crear productos', 'productos'],
        ['products.update', 'Editar productos', 'productos'],
        ['products.delete', 'Eliminar productos', 'productos'],
        ['categories.manage', 'Administrar categorías', 'catalogo'],
        ['brands.manage', 'Administrar marcas', 'catalogo'],
        ['hero.manage', 'Administrar carrusel de portada', 'contenido'],
        ['clients.manage', 'Administrar fotos de clientes', 'contenido'],
    ];

    private const ROLES = [
        ['admin', 'Administrador', 'Acceso total al panel', '*'],
        ['editor', 'Editor', 'Productos y contenido, sin eliminar productos ni tocar categorías o marcas',
            ['products.view', 'products.create', 'products.update', 'hero.manage', 'clients.manage']],
    ];

    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return array{username: string, email: string, password: string} */
    public function run(string $name, string $username, string $email, string $password): array
    {
        $insertPermission = $this->pdo->prepare('INSERT INTO permissions (slug, name, module) VALUES (?, ?, ?)');
        $permissionIds = [];
        foreach (self::PERMISSIONS as [$slug, $label, $module]) {
            $insertPermission->execute([$slug, $label, $module]);
            $permissionIds[$slug] = (int) $this->pdo->lastInsertId();
        }

        $insertRole = $this->pdo->prepare('INSERT INTO roles (slug, name, description) VALUES (?, ?, ?)');
        $link = $this->pdo->prepare('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
        $roleIds = [];
        foreach (self::ROLES as [$slug, $label, $description, $permissions]) {
            $insertRole->execute([$slug, $label, $description]);
            $roleIds[$slug] = (int) $this->pdo->lastInsertId();
            foreach ($permissions === '*' ? array_keys($permissionIds) : $permissions as $permission) {
                $link->execute([$roleIds[$slug], $permissionIds[$permission]]);
            }
        }

        $this->pdo->prepare('INSERT INTO users (role_id, name, username, email, password_hash) VALUES (?, ?, ?, ?, ?)')
            ->execute([$roleIds['admin'], $name, strtolower($username), strtolower($email), password_hash($password, PASSWORD_DEFAULT)]);

        return ['username' => strtolower($username), 'email' => $email, 'password' => $password];
    }
}
