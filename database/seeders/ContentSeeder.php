<?php

declare(strict_types=1);

/**
 * Carga el contenido que antes estaba escrito en index.html
 * (seeders/data/content.json): anuncios, eventos, carrusel y fotos de clientes.
 */
final class ContentSeeder
{
    private array $eventIds = [];

    public function __construct(
        private readonly PDO $pdo,
        private readonly CatalogSeeder $catalog
    ) {
    }

    public function run(array $data): void
    {
        $this->seedAnnouncements($data['announcements']);
        $this->seedEvents($data['venues'], $data['events']);
        $this->seedHeroSlides($data['hero_slides']);
        $this->seedClients($data['clients']);
    }

    private function seedAnnouncements(array $texts): void
    {
        $insert = $this->pdo->prepare('INSERT INTO announcements (text, sort_order) VALUES (?, ?)');
        foreach ($texts as $order => $text) {
            $insert->execute([$text, $order]);
        }
    }

    private function seedEvents(array $venues, array $events): void
    {
        $venueIds = [];
        $insertVenue = $this->pdo->prepare('INSERT INTO venues (name, city) VALUES (?, ?)');
        foreach ($venues as $venue) {
            $insertVenue->execute([$venue['name'], $venue['city']]);
            $venueIds[$venue['key']] = (int) $this->pdo->lastInsertId();
        }

        $insertEvent = $this->pdo->prepare(
            'INSERT INTO events (venue_id, title, subtitle, poster_url, whatsapp_message) VALUES (?, ?, ?, ?, ?)'
        );
        foreach ($events as $event) {
            $insertEvent->execute([
                $venueIds[$event['venue']], $event['title'], $event['subtitle'], $event['poster_url'], $event['whatsapp_message'],
            ]);
            $eventId = (int) $this->pdo->lastInsertId();
            $this->eventIds[$event['key']] = $eventId;

            foreach ($event['guest_barbers'] as $order => $name) {
                $this->addParticipant($eventId, $name, null, 'guest_barber', $order);
            }
            foreach ($event['sponsors'] as $order => $sponsor) {
                $this->addParticipant($eventId, $sponsor['name'], $sponsor['brand'] ?? null, 'sponsor', $order);
            }
        }
    }

    private function addParticipant(int $eventId, string $name, ?string $brand, string $kind, int $order): void
    {
        $find = $this->pdo->prepare('SELECT id FROM participants WHERE name = ?');
        $find->execute([$name]);
        $id = $find->fetchColumn();
        if ($id === false) {
            $this->pdo->prepare('INSERT INTO participants (name, brand_id) VALUES (?, ?)')
                ->execute([$name, $brand !== null ? $this->catalog->brandId($brand) : null]);
            $id = $this->pdo->lastInsertId();
        }
        $this->pdo->prepare('INSERT INTO event_participants (event_id, participant_id, kind, sort_order) VALUES (?, ?, ?, ?)')
            ->execute([$eventId, $id, $kind, $order]);
    }

    private function seedHeroSlides(array $slides): void
    {
        $insert = $this->pdo->prepare(
            'INSERT INTO hero_slides (type, eyebrow, title, title_highlight, body, background_url, video_url, cta_label, cta_url,
                                      cta_category_id, show_whatsapp_button, theme, event_id, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $image = $this->pdo->prepare('INSERT INTO hero_slide_images (hero_slide_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');

        foreach ($slides as $order => $s) {
            $insert->execute([
                $s['type'], $s['eyebrow'], $s['title'], $s['title_highlight'], $s['body'],
                $s['background_url'] ?? null, $s['video_url'] ?? null, $s['cta_label'], $s['cta_url'],
                isset($s['cta_category']) ? $this->catalog->categoryId($s['cta_category']) : null,
                (int) ($s['show_whatsapp_button'] ?? false), $s['theme'],
                isset($s['event']) ? $this->eventIds[$s['event']] : null,
                $order,
            ]);
            $slideId = (int) $this->pdo->lastInsertId();
            foreach ($s['images'] as $k => $img) {
                $image->execute([$slideId, $img['url'], $img['alt'], $k]);
            }
        }
    }

    private function seedClients(array $clients): void
    {
        $insert = $this->pdo->prepare('INSERT INTO client_photos (image_url, caption, sort_order) VALUES (?, ?, ?)');
        foreach ($clients as $order => $client) {
            $insert->execute([$client['image_url'], $client['caption'], $order]);
        }
    }
}
