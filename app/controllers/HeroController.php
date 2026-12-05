<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\HeroService;

final class HeroController
{
    public function __construct(private readonly HeroService $hero)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->hero->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->hero->listAll());
    }

    public function store(Request $request): Response
    {
        return Response::created($this->hero->create($request->all()));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->hero->update($request->intParam('id'), $request->all()));
    }

    public function destroy(Request $request): Response
    {
        $this->hero->delete($request->intParam('id'));
        return Response::noContent();
    }

    public function reorder(Request $request): Response
    {
        return Response::json($this->hero->reorder($request->input('ids')));
    }

    public function removeBackground(Request $request): Response
    {
        return Response::json($this->hero->removeBackground($request->intParam('id')));
    }

    public function uploadBackground(Request $request): Response
    {
        return Response::json($this->hero->uploadBackground($request->intParam('id'), $request->file('image')));
    }

    public function storeImage(Request $request): Response
    {
        return Response::created($this->hero->addImage($request->intParam('id'), $request->file('image'), $request->input('alt')));
    }

    public function destroyImage(Request $request): Response
    {
        return Response::json($this->hero->deleteImage($request->intParam('id'), $request->intParam('imageId')));
    }
}
