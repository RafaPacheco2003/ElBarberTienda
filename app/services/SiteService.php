<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Event;
use App\Repositories\AnnouncementRepository;
use App\Repositories\EventRepository;
use App\Repositories\SettingRepository;

/** Contenido general de la página: ajustes públicos, barra de anuncios y eventos. */
final class SiteService
{
    public function __construct(
        private readonly SettingRepository $settings,
        private readonly AnnouncementRepository $announcements,
        private readonly EventRepository $events
    ) {
    }

    /** Solo los ajustes que puede ver cualquier visitante. */
    public function publicSettings(): array
    {
        $all = $this->settings->all();
        return ['whatsappNumber' => $all['wa_number'] ?? null];
    }

    public function announcements(): array
    {
        return $this->announcements->activeTexts();
    }

    public function events(): array
    {
        return array_map(static fn (Event $e) => $e->toArray(), $this->events->upcoming());
    }
}
