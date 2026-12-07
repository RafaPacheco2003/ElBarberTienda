<?php

declare(strict_types=1);

namespace App\Models;

final class User
{
    public function __construct(
        private readonly int $id,
        private readonly string $name,
        private readonly string $username,
        private readonly string $email,
        private readonly string $passwordHash,
        private readonly string $roleName,
        private readonly bool $isActive
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['name'],
            (string) ($row['username'] ?? ''),
            $row['email'],
            $row['password_hash'],
            $row['role_name'],
            (bool) $row['is_active']
        );
    }

    public function id(): int
    {
        return $this->id;
    }

    public function passwordHash(): string
    {
        return $this->passwordHash;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    /** Nunca incluye el hash de la contraseña. */
    public function toArray(): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'username' => $this->username, 'email' => $this->email, 'role' => $this->roleName];
    }
}
