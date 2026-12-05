<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ThemeService;

final class ThemeController
{
    public function __construct(private readonly ThemeService $themes)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->themes->list());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->themes->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->themes->update($request->intParam('id'), $request->all()));
    }

    public function destroy(Request $request): Response
    {
        $this->themes->delete($request->intParam('id'), $request->user()['id']);
        return Response::noContent();
    }

    public function activate(Request $request): Response
    {
        return Response::json($this->themes->activate($request->intParam('id'), $request->user()['id']));
    }
}
