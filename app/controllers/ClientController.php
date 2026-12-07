<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ClientService;

final class ClientController
{
    public function __construct(private readonly ClientService $clients)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json($this->clients->listPublic());
    }

    public function adminIndex(Request $request): Response
    {
        return Response::json($this->clients->listAll());
    }

    /** Llega como formulario (multipart) porque trae la foto. */
    public function store(Request $request): Response
    {
        return Response::created($this->clients->create($request->all(), $request->file('image')));
    }

    public function update(Request $request): Response
    {
        return Response::json($this->clients->update($request->intParam('id'), $request->all()));
    }

    public function uploadImage(Request $request): Response
    {
        return Response::json($this->clients->replaceImage($request->intParam('id'), $request->file('image')));
    }

    public function destroy(Request $request): Response
    {
        $this->clients->delete($request->intParam('id'));
        return Response::noContent();
    }
}
