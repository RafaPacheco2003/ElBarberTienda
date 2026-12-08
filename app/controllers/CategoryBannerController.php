<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\CategoryBannerService;

final class CategoryBannerController
{
    public function __construct(private readonly CategoryBannerService $banners)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->banners->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->banners->listAll());
    }

    /** Llega como formulario (multipart) porque trae la imagen. */
    public function store(Request $request): Response
    {
        return Response::created($this->banners->create($request->all(), $request->file('image')));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->banners->update($request->intParam('id'), $request->all()));
    }

    public function uploadImage(Request $request): Response
    {
        return Response::json($this->banners->replaceImage($request->intParam('id'), $request->file('image')));
    }

    public function reorder(Request $request): Response
    {
        return Response::json($this->banners->reorder($request->input('ids')));
    }

    public function destroy(Request $request): Response
    {
        $this->banners->delete($request->intParam('id'));
        return Response::noContent();
    }
}
