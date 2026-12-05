<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ProductTypeService;

final class ProductTypeController
{
    public function __construct(private readonly ProductTypeService $types)
    {
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->types->listAll());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->types->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->types->update($request->intParam('id'), $request->all()));
    }

    /** DELETE /api/product-types/{id}?moveTo=ID|none */
    public function destroy(Request $request): Response
    {
        $this->types->delete($request->intParam('id'), $request->query('moveTo'));
        return Response::noContent();
    }
}
