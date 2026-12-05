# El Barber · Catálogo web

Tienda en línea (catálogo + carrito por WhatsApp) con **backend en PHP** y **frontend en HTML/CSS/JS puro**.
Los productos, marcas, categorías, carrusel, clientes y eventos viven en **MySQL** y se administran desde `/admin`.

## Estructura

```
el-barber/
├── app/                      ← backend (NO es público)
│   ├── controllers/          reciben la petición y devuelven JSON
│   ├── services/             reglas de negocio
│   ├── repositories/         consultas SQL con PDO (la única capa que toca la BD)
│   ├── models/               entidades (Product, Category, Brand, Hero, Client, User…)
│   ├── validators/           validan la entrada (fail fast)
│   ├── middlewares/          AuthMiddleware (sesión + permiso) y CsrfMiddleware
│   ├── exceptions/           ValidationException (422), NotFoundException (404), UnauthorizedException (401/403)
│   └── core/                 Router, Request, Response, Container (inyección por constructor), Database…
├── config/config.php         credenciales de la BD (NO se sube a git; copia config.example.php)
├── routes/api.php            todos los endpoints
├── database/
│   ├── migrations/           tablas (SQL)
│   ├── seeders/              datos iniciales (el catálogo que antes estaba en data.js)
│   ├── migrate.php           aplica migraciones
│   └── seed.php              llena la BD vacía y crea el primer administrador
├── storage/logs/             errores del servidor (app.log)
├── docs/base-de-datos.md     diagrama, normalización y diccionario de datos
├── bootstrap.php             autocarga + configuración + contenedor
├── dev-server.php            servidor local (solo para pruebas)
└── public_html/              ← lo único público (raíz del sitio)
    ├── index.html            la tienda (mismo diseño de siempre)
    ├── assets/css, js        estilos y scripts de la tienda (api.js pide los datos a la API)
    ├── assets/images         logo y partners (archivos fijos)
    ├── uploads/              imágenes de productos, marcas, carrusel, clientes y eventos
    ├── api/index.php         punto de entrada del backend
    └── admin/                panel de administración
```

Flujo: **Frontend → `api/index.php` → Router → Controller → Service → Repository → BD**.

## Probar en tu computadora

```bash
php -S localhost:8000 -t public_html dev-server.php
```

- Tienda: http://localhost:8000
- Panel: http://localhost:8000/admin

## Base de datos

```bash
php database/migrate.php                     # crea las tablas pendientes
php database/seed.php --admin-email=tu@correo.com --admin-password='ContraseñaSegura'
```

`seed.php` solo corre con la BD vacía. `php database/migrate.php --fresh` borra todo y empieza de cero
(solo con `'debug' => true` en `config/config.php`).

## Subir a Hostinger

1. Sube **el contenido** de `public_html/` a la carpeta `public_html` del dominio.
2. Sube `app/`, `config/`, `routes/`, `storage/` y `bootstrap.php` **una carpeta arriba** de `public_html` (no quedan públicos).
3. En el servidor, `config/config.php` con `'debug' => false`. Si la BD está en el mismo hosting, el host puede ser `localhost`.
4. `storage/logs/` y `public_html/uploads/` deben poder escribirse (permisos 755).

### Migraciones pendientes

Se aplican **después** de publicar el código nuevo (local y producción comparten la misma base de datos):
muévelas a `database/migrations/` y corre `php database/migrate.php`.

- `005_drop_category_brand.sql` — quita la columna `categories.brand_id`, que ya no se usa.
- `008_move_brand_lines_into_categories.sql` — Nish Man, Elegance, Level 3, 4 X 4, Tok, One Religion y Otras marcas
  eran marcas usadas como categorías: sus productos pasan a "Productos de aplicación" y esas categorías se eliminan.

> ⚠️ Como la base de datos es la misma, **no subas imágenes desde tu computadora**: el archivo se queda en tu Mac
> y en la tienda publicada se vería roto. Sube imágenes siempre desde el panel publicado.

## API

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/products`, `/api/products/{id}`, `/api/product-types` | público |
| GET | `/api/categories`, `/api/category-banners`, `/api/brands` | público |
| GET | `/api/hero-slides`, `/api/clients`, `/api/settings`, `/api/announcements`, `/api/events` | público |
| GET/POST | `/api/auth/csrf`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` | sesión |
| GET | `/api/admin/products`, `/api/admin/categories`, `/api/admin/brands`, `/api/admin/hero-slides`, `/api/admin/clients` | panel |
| POST/PUT/DELETE | `/api/products…`, `/api/categories…`, `/api/brands…`, `/api/hero-slides…`, `/api/clients…` | panel + permiso + CSRF |

El detalle está en `routes/api.php`.

## Qué editar

| Quiero… | Dónde |
|---|---|
| Agregar o cambiar un producto, precio o foto | Panel → Productos |
| Cambiar categorías, marcas, carrusel o fotos de clientes | Panel → la sección correspondiente |
| Cambiar el número de WhatsApp, los anuncios o el evento | Tablas `site_settings`, `announcements`, `events` (aún sin pantalla en el panel) |
| Cambiar colores o diseño | `public_html/assets/css/styles.css` |
