<?php

declare(strict_types=1);

use App\Core\Str;

/**
 * Carga el catálogo que antes estaba en js/data.js y js/config.js
 * (exportado a seeders/data/catalog.json): marcas, categorías, tipos, productos y fotos.
 */
final class CatalogSeeder
{
    public const APP_CATEGORY = 'Productos de aplicación';

    private array $brandIds = [];
    private array $categoryIds = [];
    private array $typeIds = [];

    public function __construct(private readonly PDO $pdo)
    {
    }

    public function run(array $data): void
    {
        $this->seedBrands($data['brands'], $data['products']);
        $this->seedCategories($data['sections'], $data['products']);
        $this->seedTypes($data['products']);
        $this->seedProducts($data['products']);
        $this->seedBanners($data['banners']);
        $this->pdo->prepare('INSERT INTO site_settings (`key`, value) VALUES (?, ?)')
            ->execute(['wa_number', $data['settings']['wa_number']]);
    }

    public function categoryId(string $name): int
    {
        return $this->categoryIds[$name === 'APP' ? self::APP_CATEGORY : $name];
    }

    public function brandId(string $name): ?int
    {
        return $this->brandIds[$name] ?? null;
    }

    private function seedBrands(array $marquee, array $products): void
    {
        $insert = $this->pdo->prepare(
            'INSERT INTO brands (slug, name, logo_url, logo_needs_bg, show_in_marquee, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
        );
        foreach ($marquee as $order => $brand) {
            $insert->execute([Str::slug($brand['name']), $brand['name'], $brand['logo'], (int) $brand['dark'], 1, $order]);
            $this->brandIds[$brand['name']] = (int) $this->pdo->lastInsertId();
        }
        foreach ($products as $product) {
            foreach ($product['brands'] as $name) {
                if (!isset($this->brandIds[$name])) {
                    $insert->execute([$this->uniqueSlug('brands', $name), $name, null, 0, 0, count($this->brandIds)]);
                    $this->brandIds[$name] = (int) $this->pdo->lastInsertId();
                }
            }
        }
    }

    private function seedCategories(array $sections, array $products): void
    {
        $insert = $this->pdo->prepare('INSERT INTO categories (parent_id, brand_id, slug, name, sort_order) VALUES (?, ?, ?, ?, ?)');
        $insert->execute([null, null, Str::slug(self::APP_CATEGORY), self::APP_CATEGORY, 0]);
        $appId = (int) $this->pdo->lastInsertId();
        $this->categoryIds[self::APP_CATEGORY] = $appId;

        foreach ($sections as $order => $section) {
            $insert->execute([
                $section['app'] ? $appId : null,
                $section['app'] ? $this->lineBrand($section['name'], $products) : null,
                Str::slug($section['name']),
                $section['name'],
                $order + 1,
            ]);
            $this->categoryIds[$section['name']] = (int) $this->pdo->lastInsertId();
        }
    }

    /** Si todos los productos de la sección son de una sola marca, la sección es la línea de esa marca. */
    private function lineBrand(string $section, array $products): ?int
    {
        $brands = [];
        foreach ($products as $product) {
            if ($product['category'] === $section) {
                $brands[implode(' / ', $product['brands'])] = true;
            }
        }
        return count($brands) === 1 ? $this->brandId((string) array_key_first($brands)) : null;
    }

    private function seedTypes(array $products): void
    {
        $insert = $this->pdo->prepare('INSERT INTO product_types (slug, name) VALUES (?, ?)');
        foreach ($products as $product) {
            $type = $product['type'];
            if ($type !== null && !isset($this->typeIds[$type])) {
                $insert->execute([Str::slug($type), $type]);
                $this->typeIds[$type] = (int) $this->pdo->lastInsertId();
            }
        }
    }

    private function seedProducts(array $products): void
    {
        $insert = $this->pdo->prepare(
            'INSERT INTO products (id, category_id, product_type_id, slug, name, description, price, compare_at_price, is_featured, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $brand = $this->pdo->prepare('INSERT INTO product_brands (product_id, brand_id, sort_order) VALUES (?, ?, ?)');
        $image = $this->pdo->prepare('INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)');

        foreach ($products as $order => $p) {
            // Se conserva el id original para no vaciar los carritos guardados de los visitantes
            $insert->execute([
                $p['id'],
                $this->categoryIds[$p['category']],
                $p['type'] !== null ? $this->typeIds[$p['type']] : null,
                $this->uniqueSlug('products', $p['name']),
                $p['name'],
                $p['description'],
                $p['price'],
                $p['compareAt'],
                (int) $p['featured'],
                $order,
            ]);
            foreach ($p['brands'] as $k => $name) {
                $brand->execute([$p['id'], $this->brandIds[$name], $k]);
            }
            foreach ($p['images'] as $k => $url) {
                $image->execute([$p['id'], $url, $p['name'], $k]);
            }
        }
    }

    private function seedBanners(array $banners): void
    {
        $insert = $this->pdo->prepare(
            'INSERT INTO category_banners (category_id, title, image_url, is_wide, sort_order) VALUES (?, ?, ?, ?, ?)'
        );
        foreach ($banners as $order => $banner) {
            $insert->execute([$this->categoryId($banner['category']), $banner['title'], $banner['image'], (int) $banner['wide'], $order]);
        }
    }

    private function uniqueSlug(string $table, string $text): string
    {
        $base = Str::slug($text);
        $check = $this->pdo->prepare("SELECT COUNT(*) FROM {$table} WHERE slug = ?");
        for ($n = 1, $slug = $base; ; $slug = $base . '-' . ++$n) {
            $check->execute([$slug]);
            if (!(int) $check->fetchColumn()) {
                return $slug;
            }
        }
    }
}
