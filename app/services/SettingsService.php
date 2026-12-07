<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\SettingRepository;
use App\Validators\SettingsValidator;

/** Ajustes de la tienda que se editan en el panel: WhatsApp, mensaje del carrito, logo y colores del panel. */
final class SettingsService
{
    public const DEFAULT_LOGO = 'assets/images/logo/logo.png';

    public function __construct(
        private readonly SettingRepository $settings,
        private readonly SettingsValidator $validator,
        private readonly ImageService $images,
        private readonly ThemeService $themes
    ) {
    }

    public function get(): array
    {
        $s = $this->settings->all();
        return [
            'whatsappNumber'  => $s['wa_number'] ?? '',
            'whatsappMessage' => $s['wa_message'] ?? '',
            'cartTemplate'    => $s['wa_cart_template'] ?? '',
            'cartShowPrices'  => ($s['wa_cart_show_prices'] ?? '0') === '1',
            'adminUseTheme'   => ($s['admin_use_theme'] ?? '1') === '1',
            'logoUrl'         => $s['logo_url'] ?? self::DEFAULT_LOGO,
            'defaultLogoUrl'  => self::DEFAULT_LOGO,
            'activeThemeId'   => $this->themes->active()?->id(),
        ];
    }

    public function update(array $input, ?int $userId): array
    {
        $data = $this->validator->validate($input);
        $this->settings->set('wa_number', preg_replace('/\D+/', '', $data['whatsappNumber']), $userId);
        $this->settings->set('wa_message', $data['whatsappMessage'], $userId);
        $this->settings->set('wa_cart_template', str_replace("\r", '', $data['cartTemplate']), $userId);
        $this->settings->set('wa_cart_show_prices', $data['cartShowPrices'] ? '1' : '0', $userId);
        $this->settings->set('admin_use_theme', $data['adminUseTheme'] ? '1' : '0', $userId);
        return $this->get();
    }

    public function uploadLogo(?array $file, ?int $userId): array
    {
        $old = $this->get()['logoUrl'];
        $this->settings->set('logo_url', $this->images->store($file, 'site'), $userId);
        $this->images->delete($old);
        return $this->get();
    }

    /** Vuelve al logo original. */
    public function resetLogo(?int $userId): array
    {
        $old = $this->get()['logoUrl'];
        $this->settings->set('logo_url', self::DEFAULT_LOGO, $userId);
        $this->images->delete($old);
        return $this->get();
    }
}
