<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\User;
use PDO;

final class UserRepository
{
    private const SELECT = 'SELECT u.*, r.name AS role_name FROM users u JOIN roles r ON r.id = u.role_id';

    public function __construct(private readonly PDO $pdo)
    {
    }

    public function findByUsername(string $username): ?User
    {
        try {
            $stmt = $this->pdo->prepare(self::SELECT . ' WHERE u.username = ?');
            $stmt->execute([mb_strtolower($username)]);
        } catch (\PDOException $e) {
            // 42S22 = la columna no existe: el código nuevo se subió sin correr la migración 010
            if ($e->getCode() === '42S22') {
                $m = 'El servidor aún no tiene la migración de usuarios. Corre: php database/migrate.php';
                throw new \App\Exceptions\ValidationException(['username' => $m], $m);
            }
            throw $e;
        }
        $row = $stmt->fetch();
        return $row ? User::fromRow($row) : null;
    }

    public function findByEmail(string $email): ?User
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE u.email = ?');
        $stmt->execute([strtolower($email)]);
        $row = $stmt->fetch();
        return $row ? User::fromRow($row) : null;
    }

    public function usernameExists(string $username, int $exceptId): bool
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM users WHERE username = ? AND id <> ?');
        $stmt->execute([mb_strtolower($username), $exceptId]);
        return (int) $stmt->fetchColumn() > 0;
    }

    public function updateUsername(int $id, string $username): void
    {
        $this->pdo->prepare('UPDATE users SET username = ? WHERE id = ?')->execute([mb_strtolower($username), $id]);
    }

    public function updateProfile(int $id, string $name, string $username): void
    {
        $this->pdo->prepare('UPDATE users SET name = ?, username = ? WHERE id = ?')->execute([$name, mb_strtolower($username), $id]);
    }

    public function findById(int $id): ?User
    {
        $stmt = $this->pdo->prepare(self::SELECT . ' WHERE u.id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? User::fromRow($row) : null;
    }

    /** Permisos efectivos: los del rol + los otorgados al usuario − los revocados al usuario. */
    public function permissionSlugs(int $userId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.slug
               FROM users u
               JOIN role_permissions rp ON rp.role_id = u.role_id
               JOIN permissions p ON p.id = rp.permission_id
              WHERE u.id = :id
                AND NOT EXISTS (SELECT 1 FROM user_permissions up
                                 WHERE up.user_id = u.id AND up.permission_id = p.id AND up.granted = 0)
             UNION
             SELECT p.slug
               FROM user_permissions up
               JOIN permissions p ON p.id = up.permission_id
              WHERE up.user_id = :id2 AND up.granted = 1'
        );
        $stmt->execute(['id' => $userId, 'id2' => $userId]);
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }

    public function touchLastLogin(int $id): void
    {
        $this->pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([$id]);
    }

    public function updatePasswordHash(int $id, string $hash): void
    {
        $this->pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([$hash, $id]);
    }
}
