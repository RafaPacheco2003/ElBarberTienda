<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\SettingsService;

/** Configuración de la tienda (panel). */
final class SettingsController
{
    public function __construct(private readonly SettingsService $settings)
    {
    }

    public function show(Request $request): Response
    {
        return Response::json($this->settings->get());
    }

    public function update(Request $request): Response
    {
        return Response::json($this->settings->update($request->all(), $request->user()['id']));
    }

    public function uploadLogo(Request $request): Response
    {
        return Response::json($this->settings->uploadLogo($request->file('image'), $request->user()['id']));
    }

    public function resetLogo(Request $request): Response
    {
        return Response::json($this->settings->resetLogo($request->user()['id']));
    }
}
