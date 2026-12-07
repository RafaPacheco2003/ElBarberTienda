<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;
use App\Models\Hero;
use App\Repositories\CategoryRepository;
use App\Repositories\HeroRepository;
use App\Validators\HeroValidator;

final class HeroService
{
    public function __construct(
        private readonly HeroRepository $slides,
        private readonly CategoryRepository $categories,
        private readonly HeroValidator $validator,
        private readonly ImageService $images
    ) {
    }

    public function listPublic(): array
    {
        return array_map(static fn (Hero $h) => $h->toArray(), $this->slides->all(true));
    }

    public function listAll(): array
    {
        return array_map(static fn (Hero $h) => $h->toArray(), $this->slides->all(false));
    }

    public function create(array $input): array
    {
        $id = $this->slides->insert($this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    public function update(int $id, array $input): array
    {
        $this->findOrFail($id);
        $this->slides->update($id, $this->toRow($this->validator->validate($input)));
        return $this->findOrFail($id)->toArray();
    }

    public function delete(int $id): void
    {
        $slide = $this->findOrFail($id);
        $this->slides->delete($id);
        foreach ([$slide->backgroundUrl(), ...$slide->imageUrls()] as $url) {
            $this->images->delete($url);
        }
    }

    /** @param mixed $ids todos los banners en el nuevo orden */
    public function reorder(mixed $ids): array
    {
        $ids = is_array($ids) ? array_map('intval', $ids) : [];
        $current = $this->slides->allIds();
        if (count($ids) !== count($current) || array_diff($current, $ids)) {
            throw ValidationException::single('ids', 'Envía todos los banners en el nuevo orden.');
        }
        $this->slides->reorder($ids);
        return $this->listAll();
    }

    /** Quita la imagen de fondo. */
    public function removeBackground(int $id): array
    {
        $slide = $this->findOrFail($id);
        $this->slides->updateBackground($id, null);
        $this->images->delete($slide->backgroundUrl());
        return $this->findOrFail($id)->toArray();
    }

    public function uploadBackground(int $id, ?array $file): array
    {
        $slide = $this->findOrFail($id);
        $this->slides->updateBackground($id, $this->images->store($file, 'hero'));
        $this->images->delete($slide->backgroundUrl());
        return $this->findOrFail($id)->toArray();
    }

    public function addImage(int $id, ?array $file, ?string $alt): array
    {
        $this->findOrFail($id);
        $this->slides->insertImage($id, $this->images->store($file, 'hero'), $alt !== null ? mb_substr(trim($alt), 0, 255) : null);
        return $this->findOrFail($id)->toArray();
    }

    public function deleteImage(int $id, int $imageId): array
    {
        $url = $this->slides->findImageUrl($id, $imageId) ?? throw new NotFoundException('La imagen no existe.');
        $this->slides->deleteImage($imageId);
        $this->images->delete($url);
        return $this->findOrFail($id)->toArray();
    }

    private function findOrFail(int $id): Hero
    {
        return $this->slides->find($id) ?? throw new NotFoundException('El banner no existe.');
    }

    private function toRow(array $data): array
    {
        if ($data['ctaCategoryId'] !== null && $this->categories->find($data['ctaCategoryId']) === null) {
            throw ValidationException::single('ctaCategoryId', 'La categoría no existe.');
        }
        if ($data['eventId'] !== null && !$this->slides->eventExists($data['eventId'])) {
            throw ValidationException::single('eventId', 'El evento no existe.');
        }
        return [
            'type'                 => $data['type'],
            'eyebrow'              => $data['eyebrow'],
            'title'                => $data['title'],
            'title_highlight'      => $data['titleHighlight'],
            'body'                 => $data['body'],
            'video_url'            => $data['videoUrl'],
            'cta_label'            => $data['ctaLabel'],
            'cta_url'              => $data['ctaUrl'],
            'cta_category_id'      => $data['ctaCategoryId'],
            'show_whatsapp_button' => $data['showWhatsappButton'],
            'theme'                => $data['theme'],
            'layout'               => $data['layout'],
            'title_size'           => $data['titleSize'],
            'background_color'     => $data['backgroundColor'],
            'accent_color'         => $data['accentColor'],
            'text_color'           => $data['textColor'],
            'background_dim'       => $data['backgroundDim'],
            'background_blur'      => $data['backgroundBlur'],
            'design'               => json_encode($data['design'], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            'event_id'             => $data['type'] === 'event' ? $data['eventId'] : null,
            'sort_order'           => $data['sortOrder'] ?? 0,
            'is_active'            => $data['isActive'],
        ];
    }
}
