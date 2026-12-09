<?php

declare(strict_types=1);

/**
 * Endpoints de la API. Solo asocian ruta → controlador y sus middlewares:
 *   'auth'              sesión iniciada
 *   'auth:<permiso>'    sesión + ese permiso
 *   'csrf'              encabezado X-CSRF-Token válido (todo lo que modifica datos)
 *   'throttle:<grupo>'  límite de peticiones por IP (write, upload, auth). Ver ThrottleMiddleware.
 *                       Además, api/index.php limita TODA la API a 240 peticiones por minuto por IP.
 *
 * @var App\Core\Router $router
 */

use App\Controllers\AuthController;
use App\Controllers\BrandController;
use App\Controllers\CategoryBannerController;
use App\Controllers\CategoryController;
use App\Controllers\ClientController;
use App\Controllers\HeroController;
use App\Controllers\LocationController;
use App\Controllers\ProductController;
use App\Controllers\ProductTypeController;
use App\Controllers\SettingsController;
use App\Controllers\SiteController;
use App\Controllers\ThemeController;

// ---------- Tienda (públicos, solo lectura) ----------
$router->get('/api/products', [ProductController::class, 'index']);
$router->get('/api/products/{id}', [ProductController::class, 'show']);
$router->get('/api/product-types', [ProductController::class, 'types']);
$router->get('/api/categories', [CategoryController::class, 'index']);
$router->get('/api/category-banners', [CategoryBannerController::class, 'index']);
$router->get('/api/brands', [BrandController::class, 'index']);
$router->get('/api/hero-slides', [HeroController::class, 'index']);
$router->get('/api/clients', [ClientController::class, 'index']);
$router->get('/api/settings', [SiteController::class, 'settings']);
$router->get('/api/announcements', [SiteController::class, 'announcements']);
$router->get('/api/events', [SiteController::class, 'events']);
$router->get('/api/locations', [LocationController::class, 'index']);

// ---------- Sesión del panel ----------
$router->get('/api/auth/csrf', [AuthController::class, 'csrf'], ['throttle:auth']);
$router->post('/api/auth/login', [AuthController::class, 'login'], ['throttle:auth', 'csrf']);
$router->post('/api/auth/logout', [AuthController::class, 'logout'], ['auth', 'csrf', 'throttle:write']);
$router->get('/api/auth/me', [AuthController::class, 'me'], ['auth']);
$router->put('/api/auth/account', [AuthController::class, 'updateAccount'], ['auth', 'csrf', 'throttle:write']);

// ---------- Panel: productos ----------
$router->get('/api/admin/products', [ProductController::class, 'adminIndex'], ['auth:products.view']);
$router->post('/api/products', [ProductController::class, 'store'], ['auth:products.create', 'csrf', 'throttle:write']);
$router->put('/api/products/{id}', [ProductController::class, 'update'], ['auth:products.update', 'csrf', 'throttle:write']);
$router->delete('/api/products/{id}', [ProductController::class, 'destroy'], ['auth:products.delete', 'csrf', 'throttle:write']);
$router->post('/api/products/{id}/images', [ProductController::class, 'storeImage'], ['auth:products.update', 'csrf', 'throttle:upload']);
$router->put('/api/products/{id}/images/order', [ProductController::class, 'reorderImages'], ['auth:products.update', 'csrf', 'throttle:write']);
$router->delete('/api/products/{id}/images/{imageId}', [ProductController::class, 'destroyImage'], ['auth:products.update', 'csrf', 'throttle:write']);

// ---------- Panel: tipos de producto ----------
$router->get('/api/admin/product-types', [ProductTypeController::class, 'adminIndex'], ['auth']);
$router->post('/api/product-types', [ProductTypeController::class, 'store'], ['auth:types.manage', 'csrf', 'throttle:write']);
$router->put('/api/product-types/{id}', [ProductTypeController::class, 'update'], ['auth:types.manage', 'csrf', 'throttle:write']);
$router->delete('/api/product-types/{id}', [ProductTypeController::class, 'destroy'], ['auth:types.manage', 'csrf', 'throttle:write']);

// ---------- Panel: categorías ----------
$router->get('/api/admin/categories', [CategoryController::class, 'adminIndex'], ['auth']);
$router->post('/api/categories', [CategoryController::class, 'store'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->put('/api/categories/order', [CategoryController::class, 'reorder'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->put('/api/categories/{id}', [CategoryController::class, 'update'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->delete('/api/categories/{id}', [CategoryController::class, 'destroy'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->post('/api/categories/{id}/image', [CategoryController::class, 'uploadImage'], ['auth:categories.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/categories/{id}/image', [CategoryController::class, 'removeImage'], ['auth:categories.manage', 'csrf', 'throttle:write']);

// ---------- Panel: "Compra por categoría" (recuadros de la portada) ----------
$router->get('/api/admin/category-banners', [CategoryBannerController::class, 'adminIndex'], ['auth']);
$router->post('/api/category-banners', [CategoryBannerController::class, 'store'], ['auth:categories.manage', 'csrf', 'throttle:upload']);
$router->put('/api/category-banners/order', [CategoryBannerController::class, 'reorder'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->put('/api/category-banners/{id}', [CategoryBannerController::class, 'update'], ['auth:categories.manage', 'csrf', 'throttle:write']);
$router->post('/api/category-banners/{id}/image', [CategoryBannerController::class, 'uploadImage'], ['auth:categories.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/category-banners/{id}', [CategoryBannerController::class, 'destroy'], ['auth:categories.manage', 'csrf', 'throttle:write']);

// ---------- Panel: marcas ----------
$router->get('/api/admin/brands', [BrandController::class, 'adminIndex'], ['auth']);
$router->post('/api/brands', [BrandController::class, 'store'], ['auth:brands.manage', 'csrf', 'throttle:write']);
$router->put('/api/brands/{id}', [BrandController::class, 'update'], ['auth:brands.manage', 'csrf', 'throttle:write']);
$router->post('/api/brands/{id}/logo', [BrandController::class, 'uploadLogo'], ['auth:brands.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/brands/{id}', [BrandController::class, 'destroy'], ['auth:brands.manage', 'csrf', 'throttle:write']);

// ---------- Panel: carrusel de portada ----------
$router->get('/api/admin/hero-slides', [HeroController::class, 'adminIndex'], ['auth:hero.manage']);
$router->post('/api/hero-slides', [HeroController::class, 'store'], ['auth:hero.manage', 'csrf', 'throttle:write']);
$router->put('/api/hero-slides/order', [HeroController::class, 'reorder'], ['auth:hero.manage', 'csrf', 'throttle:write']);
$router->put('/api/hero-slides/{id}', [HeroController::class, 'update'], ['auth:hero.manage', 'csrf', 'throttle:write']);
$router->delete('/api/hero-slides/{id}', [HeroController::class, 'destroy'], ['auth:hero.manage', 'csrf', 'throttle:write']);
$router->post('/api/hero-slides/{id}/background', [HeroController::class, 'uploadBackground'], ['auth:hero.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/hero-slides/{id}/background', [HeroController::class, 'removeBackground'], ['auth:hero.manage', 'csrf', 'throttle:write']);
$router->post('/api/hero-slides/{id}/images', [HeroController::class, 'storeImage'], ['auth:hero.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/hero-slides/{id}/images/{imageId}', [HeroController::class, 'destroyImage'], ['auth:hero.manage', 'csrf', 'throttle:write']);

// ---------- Panel: fotos de clientes ----------
$router->get('/api/admin/clients', [ClientController::class, 'adminIndex'], ['auth:clients.manage']);
$router->post('/api/clients', [ClientController::class, 'store'], ['auth:clients.manage', 'csrf', 'throttle:write']);
$router->put('/api/clients/{id}', [ClientController::class, 'update'], ['auth:clients.manage', 'csrf', 'throttle:write']);
$router->delete('/api/clients/{id}', [ClientController::class, 'destroy'], ['auth:clients.manage', 'csrf', 'throttle:write']);
$router->post('/api/clients/{id}/image', [ClientController::class, 'uploadImage'], ['auth:clients.manage', 'csrf', 'throttle:upload']);

// ---------- Panel: ubicaciones (mapas) ----------
$router->get('/api/admin/locations', [LocationController::class, 'adminIndex'], ['auth:locations.manage']);
$router->post('/api/locations', [LocationController::class, 'store'], ['auth:locations.manage', 'csrf', 'throttle:write']);
$router->put('/api/locations/{id}', [LocationController::class, 'update'], ['auth:locations.manage', 'csrf', 'throttle:write']);
$router->delete('/api/locations/{id}', [LocationController::class, 'destroy'], ['auth:locations.manage', 'csrf', 'throttle:write']);

// ---------- Panel: configuración (WhatsApp, mensaje del carrito, logo y colores) ----------
$router->get('/api/admin/settings', [SettingsController::class, 'show'], ['auth:settings.manage']);
$router->put('/api/settings', [SettingsController::class, 'update'], ['auth:settings.manage', 'csrf', 'throttle:write']);
$router->post('/api/settings/logo', [SettingsController::class, 'uploadLogo'], ['auth:settings.manage', 'csrf', 'throttle:upload']);
$router->delete('/api/settings/logo', [SettingsController::class, 'resetLogo'], ['auth:settings.manage', 'csrf', 'throttle:write']);
$router->get('/api/admin/themes', [ThemeController::class, 'index'], ['auth:settings.manage']);
$router->post('/api/themes', [ThemeController::class, 'store'], ['auth:settings.manage', 'csrf', 'throttle:write']);
$router->put('/api/themes/{id}', [ThemeController::class, 'update'], ['auth:settings.manage', 'csrf', 'throttle:write']);
$router->put('/api/themes/{id}/activate', [ThemeController::class, 'activate'], ['auth:settings.manage', 'csrf', 'throttle:write']);
$router->delete('/api/themes/{id}', [ThemeController::class, 'destroy'], ['auth:settings.manage', 'csrf', 'throttle:write']);
