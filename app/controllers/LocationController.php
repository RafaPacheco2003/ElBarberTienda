<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\LocationService;

final class LocationController
{
    public function __construct(private readonly LocationService $locations)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->locations->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->locations->listAll());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->locations->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->locations->update($request->intParam('id'), $request->all()));
    }

    public function destroy(Request $request): Response
    {
        $this->locations->delete($request->intParam('id'));
        return Response::noContent();
    }
}
