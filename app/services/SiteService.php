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
        private readonly EventRepository $events,
        private readonly ThemeService $themes
    ) {
    }

    /** Solo los ajustes que puede ver cualquier visitante. */
    public function publicSettings(): array
    {
        $all = $this->settings->all();
        return [
            'whatsappNumber'  => $all['wa_number'] ?? null,
            'whatsappMessage' => $all['wa_message'] ?? null,
            'cartTemplate'    => $all['wa_cart_template'] ?? null,
            'cartShowPrices'  => ($all['wa_cart_show_prices'] ?? '0') === '1',
            'adminUseTheme'   => ($all['admin_use_theme'] ?? '1') === '1',
            'logoUrl'         => $all['logo_url'] ?? null,
            'theme'           => $this->themes->active()?->cssVariables(),
        ];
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
