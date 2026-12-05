<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\BrandService;

final class BrandController
{
    public function __construct(private readonly BrandService $brands)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->brands->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->brands->listAll());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->brands->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->brands->update($request->intParam('id'), $request->all()));
    }

    public function uploadLogo(Request $request): Response
    {
        return Response::json($this->brands->uploadLogo($request->intParam('id'), $request->file('image')));
    }

    public function destroy(Request $request): Response
    {
        $this->brands->delete($request->intParam('id'));
        return Response::noContent();
    }
}
