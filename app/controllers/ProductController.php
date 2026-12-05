<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ProductService;

final class ProductController
{
    public function __construct(private readonly ProductService $products)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->products->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->products->listAll());
    }

    public function show(Request $request): Response
    {
        return Response::json($this->products->get($request->intParam('id')));
    }

    public function types(Request $request): Response
    {
        return Response::json($this->products->types());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->products->create($request->all(), $request->user()['id']));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->products->update($request->intParam('id'), $request->all(), $request->user()['id']));
    }

    public function destroy(Request $request): Response
    {
        $this->products->delete($request->intParam('id'));
        return Response::noContent();
    }

    public function storeImage(Request $request): Response
    {
        return Response::created($this->products->addImage($request->intParam('id'), $request->file('image')));
    }

    public function destroyImage(Request $request): Response
    {
        return Response::json($this->products->deleteImage($request->intParam('id'), $request->intParam('imageId')));
    }

    public function reorderImages(Request $request): Response
    {
        return Response::json($this->products->reorderImages($request->intParam('id'), $request->input('imageIds')));
    }
}
