<?php

declare(strict_types=1);

namespace App\Models;

final class Event
{
    /** @param array<int, array{name: string, kind: string}> $participants */
    public function __construct(
        private readonly array $row,
        private readonly array $participants
    ) {
    }

    public function toArray(): array
    {
        $names = static fn (string $kind, array $list) => array_values(array_map(
            static fn (array $p) => $p['name'],
            array_filter($list, static fn (array $p) => $p['kind'] === $kind)
        ));

        return [
            'id'              => (int) $this->row['id'],
            'title'           => $this->row['title'],
            'subtitle'        => $this->row['subtitle'],
            'posterUrl'       => $this->row['poster_url'],
            'venue'           => $this->row['venue_name'],
            'city'            => $this->row['venue_city'],
            'startsAt'        => $this->row['starts_at'],
            'endsAt'          => $this->row['ends_at'],
            'whatsappMessage' => $this->row['whatsapp_message'],
            'guestBarbers'    => $names('guest_barber', $this->participants),
            'sponsors'        => $names('sponsor', $this->participants),
        ];
    }
}
