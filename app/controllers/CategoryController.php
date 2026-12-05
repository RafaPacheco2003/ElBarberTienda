<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\CategoryService;

final class CategoryController
{
    public function __construct(private readonly CategoryService $categories)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->categories->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->categories->listAll());
    }

    public function banners(Request $request): Response
    {
        return Response::json($this->categories->banners());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->categories->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->categories->update($request->intParam('id'), $request->all()));
    }

    public function uploadImage(Request $request): Response
    {
        return Response::json($this->categories->uploadImage($request->intParam('id'), $request->file('image')));
    }

    public function removeImage(Request $request): Response
    {
        return Response::json($this->categories->removeImage($request->intParam('id')));
    }

    public function destroy(Request $request): Response
    {
        $this->categories->delete($request->intParam('id'));
        return Response::noContent();
    }
}
