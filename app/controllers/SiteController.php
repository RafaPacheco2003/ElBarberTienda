<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\SiteService;

/** Ajustes públicos, barra de anuncios y eventos de la portada. */
final class SiteController
{
    public function __construct(private readonly SiteService $site)
    {
    }

    public function settings(Request $request): Response
    {
        return Response::json($this->site->publicSettings());
    }

    public function announcements(Request $request): Response
    {
        return Response::json($this->site->announcements());
    }

    public function events(Request $request): Response
    {
        return Response::json($this->site->events());
    }
}
