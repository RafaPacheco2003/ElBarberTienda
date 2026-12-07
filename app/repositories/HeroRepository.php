<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Hero;
use App\Core\Repository;
use PDO;

final class HeroRepository extends Repository
{
    protected const TABLE = 'hero_slides';
    protected const COLUMNS = [
        'type', 'eyebrow', 'title', 'title_highlight', 'body', 'video_url', 'cta_label', 'cta_url',
        'cta_category_id', 'show_whatsapp_button', 'theme', 'layout', 'title_size', 'background_color',
        'accent_color', 'text_color', 'background_dim', 'background_blur', 'design', 'event_id', 'sort_order', 'is_active',
    ];

    /** @return Hero[] */
    public function all(bool $onlyActive): array
    {
        $where = $onlyActive ? ' WHERE is_active = 1' : '';
        $images = $this->imagesBySlide();
        return array_map(
            static fn (array $row) => Hero::fromRow($row, $images[$row['id']] ?? []),
            $this->pdo->query('SELECT * FROM hero_slides' . $where . ' ORDER BY sort_order, id')->fetchAll()
        );
    }

    public function find(int $id): ?Hero
    {
        $stmt = $this->pdo->prepare('SELECT * FROM hero_slides WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? Hero::fromRow($row, $this->imagesBySlide($id)[$id] ?? []) : null;
    }

    public function insert(array $data): int
    {
        return $this->insertRow($data);
    }

    public function update(int $id, array $data): void
    {
        $this->updateRow($id, $data);
    }

    public function updateBackground(int $id, ?string $url): void
    {
        $this->pdo->prepare('UPDATE hero_slides SET background_url = ? WHERE id = ?')->execute([$url, $id]);
    }


    /** @return int[] */
    public function allIds(): array
    {
        return array_map('intval', $this->pdo->query('SELECT id FROM hero_slides')->fetchAll(\PDO::FETCH_COLUMN));
    }

    /** @param int[] $ids en el nuevo orden */
    public function reorder(array $ids): void
    {
        $stmt = $this->pdo->prepare('UPDATE hero_slides SET sort_order = ? WHERE id = ?');
        foreach (array_values($ids) as $order => $id) {
            $stmt->execute([$order, $id]);
        }
    }

    public function findImageUrl(int $slideId, int $imageId): ?string
    {
        $stmt = $this->pdo->prepare('SELECT url FROM hero_slide_images WHERE id = ? AND hero_slide_id = ?');
        $stmt->execute([$imageId, $slideId]);
        $url = $stmt->fetchColumn();
        return $url === false ? null : $url;
    }

    public function insertImage(int $slideId, string $url, ?string $alt): void
    {
        $this->pdo->prepare(
            'INSERT INTO hero_slide_images (hero_slide_id, url, alt, sort_order)
             SELECT ?, ?, ?, COALESCE(MAX(sort_order) + 1, 0) FROM hero_slide_images WHERE hero_slide_id = ?'
        )->execute([$slideId, $url, $alt, $slideId]);
    }

    public function deleteImage(int $imageId): void
    {
        $this->pdo->prepare('DELETE FROM hero_slide_images WHERE id = ?')->execute([$imageId]);
    }

    public function eventExists(int $eventId): bool
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM events WHERE id = ?');
        $stmt->execute([$eventId]);
        return (int) $stmt->fetchColumn() > 0;
    }

    /** @return array<int, array<int, array{id: int, url: string, alt: ?string}>> */
    private function imagesBySlide(?int $slideId = null): array
    {
        $sql = 'SELECT id, hero_slide_id, url, alt FROM hero_slide_images'
            . ($slideId !== null ? ' WHERE hero_slide_id = ?' : '')
            . ' ORDER BY hero_slide_id, sort_order, id';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($slideId !== null ? [$slideId] : []);

        $grouped = [];
        foreach ($stmt as $row) {
            $grouped[(int) $row['hero_slide_id']][] = ['id' => (int) $row['id'], 'url' => $row['url'], 'alt' => $row['alt']];
        }
        return $grouped;
    }
}
