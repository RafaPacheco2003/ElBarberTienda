<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class AnnouncementRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** @return string[] textos activos en orden */
    public function activeTexts(): array
    {
        return $this->pdo->query('SELECT text FROM announcements WHERE is_active = 1 ORDER BY sort_order, id')->fetchAll(PDO::FETCH_COLUMN);
    }
}
