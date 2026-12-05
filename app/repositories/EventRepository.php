<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Models\Event;
use PDO;

final class EventRepository
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    /** Eventos activos que no han terminado. @return Event[] */
    public function upcoming(): array
    {
        $rows = $this->pdo->query(
            'SELECT e.*, v.name AS venue_name, v.city AS venue_city
               FROM events e
          LEFT JOIN venues v ON v.id = e.venue_id
              WHERE e.is_active = 1 AND (e.ends_at IS NULL OR e.ends_at >= NOW())
           ORDER BY e.starts_at IS NULL, e.starts_at, e.id'
        )->fetchAll();

        $participants = [];
        $stmt = $this->pdo->query(
            'SELECT ep.event_id, ep.kind, p.name
               FROM event_participants ep JOIN participants p ON p.id = ep.participant_id
           ORDER BY ep.event_id, ep.kind, ep.sort_order'
        );
        foreach ($stmt as $row) {
            $participants[(int) $row['event_id']][] = ['name' => $row['name'], 'kind' => $row['kind']];
        }

        return array_map(static fn (array $row) => new Event($row, $participants[$row['id']] ?? []), $rows);
    }
}
