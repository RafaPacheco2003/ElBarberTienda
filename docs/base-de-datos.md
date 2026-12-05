# Base de datos — El Barber

Todo lo que antes estaba escrito a mano en `js/data.js`, `js/config.js` e `index.html` ahora vive en MySQL/MariaDB
y la página lo lee desde la API en PHP. El panel (`/admin`) lo administra con usuarios, roles y permisos.

- **Fuente de verdad del esquema:** `database/migrations/*.sql`. Este documento lo explica.
- Normalizado hasta **3FN** (ver [Revisión de normalización](#revisión-de-normalización)).
- **El carrito no va en la base de datos:** se queda en `localStorage` del navegador y el pedido se manda por WhatsApp.

---

## Diagrama

```mermaid
erDiagram
    %% ===================== ACCESO =====================
    roles {
        bigint id PK
        varchar slug UK
        varchar name
        varchar description
    }
    permissions {
        bigint id PK
        varchar slug UK
        varchar name
        varchar module
        varchar description
    }
    role_permissions {
        bigint role_id PK, FK
        bigint permission_id PK, FK
    }
    users {
        bigint id PK
        bigint role_id FK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        boolean is_active
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
    }
    user_permissions {
        bigint user_id PK, FK
        bigint permission_id PK, FK
        boolean granted
    }

    roles ||--o{ users : "tiene"
    roles ||--o{ role_permissions : "incluye"
    permissions ||--o{ role_permissions : ""
    users ||--o{ user_permissions : "excepciones"
    permissions ||--o{ user_permissions : ""

    %% ===================== CATÁLOGO =====================
    brands {
        bigint id PK
        varchar slug UK
        varchar name UK
        varchar logo_url
        boolean logo_needs_bg
        boolean show_in_marquee
        int sort_order
        boolean is_active
    }
    categories {
        bigint id PK
        bigint parent_id FK
        varchar slug UK
        varchar name UK
        varchar image_url
        boolean use_product_image
        int sort_order
        boolean is_active
    }
    product_types {
        bigint id PK
        varchar slug UK
        varchar name UK
    }
    products {
        bigint id PK
        bigint category_id FK
        bigint product_type_id FK
        varchar slug UK
        varchar name
        text description
        decimal price
        decimal compare_at_price
        boolean is_featured
        boolean is_active
        int sort_order
        bigint created_by FK
        bigint updated_by FK
        timestamp created_at
        timestamp updated_at
    }
    product_brands {
        bigint product_id PK, FK
        bigint brand_id PK, FK
        int sort_order
    }
    product_images {
        bigint id PK
        bigint product_id FK
        varchar url
        varchar alt
        int sort_order
    }

    categories |o--o{ categories : "subcategorías"
    categories ||--o{ products : "agrupa"
    product_types |o--o{ products : "clasifica"
    products ||--o{ product_brands : ""
    brands ||--o{ product_brands : ""
    products ||--o{ product_images : "fotos"
    users |o--o{ products : "crea / edita"

    %% ===================== CONTENIDO DE LA PÁGINA =====================
    themes {
        bigint id PK
        varchar name UK
        boolean is_default
        char accent
        char accent_dark
        char dark
        char ink
        char background
        char soft
        char muted
        char line
    }
    site_settings {
        varchar key PK
        text value
        bigint updated_by FK
        timestamp updated_at
    }
    announcements {
        bigint id PK
        varchar text
        int sort_order
        boolean is_active
    }
    category_banners {
        bigint id PK
        bigint category_id FK
        varchar title
        varchar image_url
        boolean is_wide
        int sort_order
        boolean is_active
    }
    hero_slides {
        bigint id PK
        varchar type
        varchar eyebrow
        varchar title
        varchar title_highlight
        text body
        varchar background_url
        varchar video_url
        varchar cta_label
        varchar cta_url
        bigint cta_category_id FK
        boolean show_whatsapp_button
        varchar theme
        varchar layout
        varchar title_size
        char background_color
        char accent_color
        char text_color
        tinyint background_dim
        boolean background_blur
        bigint event_id FK
        int sort_order
        boolean is_active
    }
    hero_slide_images {
        bigint id PK
        bigint hero_slide_id FK
        varchar url
        varchar alt
        int sort_order
    }
    client_photos {
        bigint id PK
        varchar image_url
        varchar caption
        int sort_order
        boolean is_active
    }
    venues {
        bigint id PK
        varchar name
        varchar city
        varchar address
    }
    events {
        bigint id PK
        bigint venue_id FK
        varchar title
        varchar subtitle
        varchar poster_url
        datetime starts_at
        datetime ends_at
        varchar whatsapp_message
        boolean is_active
    }
    participants {
        bigint id PK
        varchar name UK
        bigint brand_id FK
    }
    event_participants {
        bigint event_id PK, FK
        bigint participant_id PK, FK
        varchar kind PK
        int sort_order
    }

    users |o--o{ site_settings : "actualiza"
    categories |o--o{ category_banners : "enlaza"
    categories |o--o{ hero_slides : "botón abre"
    events |o--o{ hero_slides : "promociona"
    hero_slides ||--o{ hero_slide_images : "imágenes"
    venues |o--o{ events : "sede"
    events ||--o{ event_participants : ""
    participants ||--o{ event_participants : ""
    brands |o--o{ participants : "es la marca"
```

---

## Revisión de normalización

### Recordatorio de las 3 formas normales

| Forma | Regla | En la práctica |
|---|---|---|
| **1FN** | Valores atómicos; nada de listas ni grupos repetidos en una columna | Una celda = un solo dato |
| **2FN** | 1FN + cada columna depende de **toda** la llave primaria (aplica a llaves compuestas) | En tablas puente, los datos extra deben depender de las dos columnas de la llave |
| **3FN** | 2FN + ninguna columna depende de otra columna que no sea llave (sin dependencias transitivas) | Si A → B → C, C va en la tabla de B |

### Problemas encontrados en los datos y cómo se resolvieron

Revisé los 500 productos de `data.js` para comprobarlo con datos reales.

| # | Forma | Problema | Solución |
|---|---|---|---|
| 1 | **1FN** | El campo *marca* tenía listas: `"Lobo / The Shave Factory"`, `"StyleCraft / Old Scull"`, `"BaBylissPRO / Tomb 45"`, `"Cleopatra / Baregk"`. | Tabla puente **`product_brands`** (N:M). `sort_order = 0` es la marca principal. |
| 2 | **1FN** | Las fotos de un producto eran un arreglo. | Tabla **`product_images`**, una fila por foto. |
| 3 | **3FN** | "Es producto de aplicación" (`app: 1`) y el banner especial `"APP"` eran datos derivados. | Jerarquía con **`categories.parent_id`**: la categoría *Productos de aplicación* agrupa a las líneas. El banner "APP" apunta a esa categoría; `category_id = NULL` significa "Todos". |
| 4 | **3FN** | En el evento, la ciudad depende del lugar (`venue → city`), no del evento. | Tabla **`venues`**. |
| 5 | **1FN / 3FN** | Barberos invitados y patrocinadores se repetirían por evento, y un patrocinador puede ser una marca (`4x4 Profesional`). | **`participants`** (con `brand_id` opcional) + tabla puente **`event_participants`**; `kind` es parte de la llave porque alguien puede ser invitado y patrocinador a la vez. |

### Lo que se dejó así a propósito

- **`product_types` es independiente de `categories`**: el mismo tipo aparece en varias categorías (*Afeitado* en 5, *Pomadas* en 5).
- **`site_settings` como clave/valor**: una configuración por fila (hoy `wa_number`). Cumple 3FN; el tipo de dato lo valida la aplicación.
- **`hero_slides.eyebrow`** (`"BaBylissPRO · WMARK · Wahl"`): es texto de diseño, no una relación con marcas.
- **Imagen de categoría "del primer producto"**: no se copia la ruta; se guarda solo la preferencia `use_product_image` y la foto se calcula al consultar. Así, si cambia el primer producto, la imagen se actualiza sola.
- **`products.name` no es único**: hay 9 nombres repetidos, por eso la llave única es `slug` (se agrega `-2`, `-3`…).
- **Aromas dentro de la descripción** (`"01 GUMGUM, 02 SPORT…"`): por ahora son texto que se muestra tal cual en la ficha; nadie los filtra ni los elige en el carrito. Si después se quiere elegir aroma en el carrito, se agrega una tabla `product_variants` (una fila por aroma).
- **Sin tabla de pedidos**: el carrito vive en el navegador y se manda por WhatsApp.

Permiso efectivo de un usuario = permisos de su rol + `user_permissions` con `granted = 1` − `user_permissions` con `granted = 0`
(`UserRepository::permissionSlugs()`):

```sql
SELECT p.slug FROM users u
JOIN role_permissions rp ON rp.role_id = u.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE u.id = :id
  AND NOT EXISTS (SELECT 1 FROM user_permissions up
                  WHERE up.user_id = u.id AND up.permission_id = p.id AND up.granted = 0)
UNION
SELECT p.slug FROM user_permissions up
JOIN permissions p ON p.id = up.permission_id
WHERE up.user_id = :id AND up.granted = 1;
```

---

## Diccionario de datos

Convenciones: `id` es `BIGINT UNSIGNED AUTO_INCREMENT`; booleanos son `TINYINT(1)`; precios `DECIMAL(10,2)` en MXN;
las rutas de imagen son relativas a `public_html/` (por ejemplo `uploads/products/…`). **N** = acepta NULL.
Todas las tablas usan InnoDB y `utf8mb4_unicode_ci`.

### Acceso

#### `roles` — Rol del usuario
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| slug | varchar(50) | | UK | `admin`, `editor` |
| name | varchar(100) | | | Nombre visible |
| description | varchar(255) | ✓ | | |

#### `permissions` — Acción permitida en el panel
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| slug | varchar(100) | | UK | `modulo.accion`, ej. `products.create`. Lo revisa `AuthMiddleware` |
| name | varchar(100) | | | Nombre visible |
| module | varchar(50) | | | `productos`, `catalogo`, `contenido` |
| description | varchar(255) | ✓ | | |

#### `role_permissions` — Permisos de cada rol (N:M)
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| role_id | bigint | | PK, FK → roles | `ON DELETE CASCADE` |
| permission_id | bigint | | PK, FK → permissions | `ON DELETE CASCADE` |

#### `users` — Usuarios del panel
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| role_id | bigint | | FK → roles | Un rol por usuario. `ON DELETE RESTRICT` |
| name | varchar(150) | | | |
| email | varchar(150) | | UK | Se guarda en minúsculas; sirve para iniciar sesión |
| password_hash | varchar(255) | | | `password_hash()` de PHP (bcrypt); nunca la contraseña en texto |
| phone | varchar(20) | ✓ | | |
| is_active | tinyint(1) | | | Default 1. En 0 no puede entrar |
| last_login_at | timestamp | ✓ | | |
| created_at / updated_at | timestamp | | | |

#### `user_permissions` — Excepciones de permisos por usuario
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| user_id | bigint | | PK, FK → users | `ON DELETE CASCADE` |
| permission_id | bigint | | PK, FK → permissions | `ON DELETE CASCADE` |
| granted | tinyint(1) | | | 1 = da un permiso extra; 0 = quita un permiso de su rol |

### Catálogo

#### `brands` — Marcas
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| slug | varchar(100) | | UK | |
| name | varchar(100) | | UK | `Nishman`, `BaBylissPRO`, `Genérico`… |
| logo_url | varchar(255) | ✓ | | |
| logo_needs_bg | tinyint(1) | | | Logo oscuro → se muestra sobre fondo blanco |
| show_in_marquee | tinyint(1) | | | Aparece en "Algunas de las marcas que manejamos" |
| sort_order | int | | | Orden en la franja |
| is_active | tinyint(1) | | | |

#### `categories` — Categorías (secciones del menú de la tienda)
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| parent_id | bigint | ✓ | FK → categories | NULL = principal; con valor = subcategoría (sale con sangría en el menú). Solo 2 niveles. `ON DELETE RESTRICT` |
| slug | varchar(100) | | UK | |
| name | varchar(100) | | UK | `Nish Man`, `Máquinas`… |
| image_url | varchar(255) | ✓ | | Imagen propia (opcional) |
| use_product_image | tinyint(1) | | | Default 1. Sin imagen propia → se muestra la foto del primer producto (incluye subcategorías) |
| sort_order | int | | | Orden en el menú |
| is_active | tinyint(1) | | | Oculta = sus productos no salen en la tienda |

> Una categoría con subcategorías (*Productos de aplicación*) no puede tener productos propios; lo valida `ProductService`.

#### `product_types` — Tipo de producto (filtro "Tipo")
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| slug | varchar(100) | | UK | |
| name | varchar(100) | | UK | `Pomadas`, `Cortadoras`… Se administran en Panel → Tipos; también se crean al escribir uno nuevo en el editor de productos. Al eliminar uno, sus productos pasan a otro tipo o quedan sin tipo |

#### `products` — Productos
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | Se conservaron los ids originales (1–500) para no vaciar carritos guardados |
| category_id | bigint | | FK → categories | `ON DELETE RESTRICT` |
| product_type_id | bigint | ✓ | FK → product_types | `ON DELETE SET NULL` |
| slug | varchar(180) | | UK | |
| name | varchar(180) | | | |
| description | text | ✓ | | Renglones que empiezan con `*` o número se muestran como lista |
| price | decimal(10,2) | ✓ | | NULL = "Consultar precio". `CHECK (price >= 0)` |
| compare_at_price | decimal(10,2) | ✓ | | Precio anterior tachado; debe ser mayor que `price` (lo valida `ProductValidator`) |
| is_featured | tinyint(1) | | | Etiqueta "Más vendido" |
| is_active | tinyint(1) | | | Oculto = no sale en la tienda |
| sort_order | int | | | Orden de "Relevancia" |
| created_by / updated_by | bigint | ✓ | FK → users | `ON DELETE SET NULL` |
| created_at / updated_at | timestamp | | | |

Índices: `(category_id, is_active)` y `(sort_order, id)`.

#### `product_brands` — Marcas de un producto (N:M)
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| product_id | bigint | | PK, FK → products | `ON DELETE CASCADE` |
| brand_id | bigint | | PK, FK → brands | `ON DELETE RESTRICT` (no se borra una marca con productos) |
| sort_order | int | | | 0 = marca principal. En la tienda se muestran unidas con " / " |

#### `product_images` — Fotos del producto
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| product_id | bigint | | FK → products | `ON DELETE CASCADE` |
| url | varchar(255) | | | |
| alt | varchar(255) | ✓ | | Texto alternativo |
| sort_order | int | | | La menor es la principal. Sin fotos se muestra el logo |

### Contenido de la página

#### `site_settings` — Ajustes generales
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| key | varchar(50) | | PK | `wa_number` (número de WhatsApp), `wa_message` (mensaje de los botones "Escríbenos"), `wa_cart_template` (estructura del mensaje del carrito; variables `{nombre}` `{productos}` `{total}` `{articulos}` `{por_confirmar}`), `logo_url`, `active_theme_id` (tema de colores en uso) |
| value | text | | | |
| updated_by | bigint | ✓ | FK → users | |
| updated_at | timestamp | | | |

#### `themes` — Temas de colores de la tienda
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| name | varchar(60) | | UK | |
| is_default | tinyint(1) | | | 1 = tema original: no se puede editar ni eliminar |
| accent / accent_dark | char(7) | | | Color principal (botones, precios, anuncios) y su tono oscuro → `--red` / `--red-d` |
| dark | char(7) | | | Fondos oscuros: encabezado, portada, pie → `--dark` |
| ink / muted | char(7) | | | Texto principal y secundario → `--ink` / `--mute` |
| background / soft / line | char(7) | | | Fondo de página, fondos suaves y bordes → `--bg` / `--soft` / `--line` |
| created_at / updated_at | timestamp | | | |

> El tema activo se guarda en `site_settings.active_theme_id` (uno solo a la vez). Si se elimina el tema activo, la tienda vuelve al original.

#### `locations` — Ubicaciones (sección "Visítanos")
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| name | varchar(100) | | | Ej. "El Barber Distribuidora", "Sucursal Centro" |
| address | varchar(255) | ✓ | | Se muestra y se usa para el botón "Cómo llegar" |
| map_embed_url | varchar(1000) | | | Solo el `src` del código "Insertar un mapa" de Google Maps (`https://www.google.com/maps/embed?…`). Cualquier otra dirección se rechaza |
| sort_order | int | | | |
| is_active | tinyint(1) | | | |
| created_at / updated_at | timestamp | | | |

#### `announcements` — Barra roja de anuncios (rota cada 4 s)
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| text | varchar(200) | | | |
| sort_order | int | | | |
| is_active | tinyint(1) | | | |

#### `category_banners` — "Compra por categoría"
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| category_id | bigint | ✓ | FK → categories | NULL = "Todos". `ON DELETE CASCADE` |
| title | varchar(100) | | | |
| image_url | varchar(255) | | | |
| is_wide | tinyint(1) | | | Banner ancho |
| sort_order | int | | | |
| is_active | tinyint(1) | | | |

#### `hero_slides` — Carrusel de la portada
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| type | varchar(20) | | | `video`, `products`, `event` (CHECK) |
| eyebrow | varchar(150) | ✓ | | Texto pequeño superior |
| title | varchar(150) | | | Cada salto de línea es un renglón |
| title_highlight | varchar(150) | ✓ | | Parte del título en rojo |
| body | text | ✓ | | |
| background_url | varchar(255) | ✓ | | Fondo (en el de video también es la imagen previa) |
| video_url | varchar(255) | ✓ | | Obligatorio si `type = video` (CHECK) |
| cta_label | varchar(50) | ✓ | | Texto del botón |
| cta_url | varchar(255) | ✓ | | `#tienda` o `#eventos` |
| cta_category_id | bigint | ✓ | FK → categories | Categoría que abre el botón. `ON DELETE SET NULL` |
| show_whatsapp_button | tinyint(1) | | | Agrega el botón "Escríbenos" |
| theme | varchar(20) | | | `default` (oscuro) o `red` (CHECK) |
| layout | varchar(20) | | | `text-left` (default), `text-right`, `text-center` (CHECK) |
| title_size | varchar(10) | | | `lg` (default), `md`, `sm` (CHECK) |
| background_color | char(7) | ✓ | | `#rrggbb`; NULL = fondo del tema |
| accent_color | char(7) | ✓ | | Color del texto resaltado y de la etiqueta superior; NULL = rojo del sitio |
| text_color | char(7) | ✓ | | NULL = blanco |
| background_dim | tinyint | | | Cuánto se oscurece la imagen de fondo, 0–95 % (default 65) |
| background_blur | tinyint(1) | | | Desenfocar la imagen de fondo (default 1) |
| event_id | bigint | ✓ | FK → events | Obligatorio si `type = event` (CHECK). `ON DELETE RESTRICT` |
| sort_order | int | | | |
| is_active | tinyint(1) | | | |

#### `hero_slide_images` — Imágenes de producto dentro de un banner
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| hero_slide_id | bigint | | FK → hero_slides | `ON DELETE CASCADE` |
| url | varchar(255) | | | |
| alt | varchar(255) | ✓ | | |
| sort_order | int | | | |

#### `client_photos` — "Nuestros clientes"
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| image_url | varchar(255) | | | |
| caption | varchar(255) | ✓ | | Texto al pie (también `alt`) |
| sort_order | int | | | |
| is_active | tinyint(1) | | | |

#### `venues` — Lugares de eventos
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| name | varchar(150) | | | `Hotel Casona 61` |
| city | varchar(100) | | | `Mérida, Yucatán` |
| address | varchar(255) | ✓ | | |

#### `events` — Eventos
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| venue_id | bigint | ✓ | FK → venues | `ON DELETE SET NULL` |
| title | varchar(150) | | | |
| subtitle | varchar(150) | ✓ | | `Barber Exhibition` |
| poster_url | varchar(255) | ✓ | | Cartel |
| starts_at / ends_at | datetime | ✓ | | Cuando pasa `ends_at` el evento deja de mostrarse solo |
| whatsapp_message | varchar(255) | ✓ | | Texto del botón "Pregunta por el evento" |
| is_active | tinyint(1) | | | |

#### `participants` — Barberos y patrocinadores
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| id | bigint | | PK | |
| name | varchar(150) | | UK | |
| brand_id | bigint | ✓ | FK → brands | Si el patrocinador es una marca del catálogo |

#### `event_participants` — Quién participa en cada evento (N:M)
| Columna | Tipo | N | Llave | Descripción |
|---|---|---|---|---|
| event_id | bigint | | PK, FK → events | `ON DELETE CASCADE` |
| participant_id | bigint | | PK, FK → participants | `ON DELETE CASCADE` |
| kind | varchar(20) | | PK | `guest_barber` o `sponsor` (CHECK) |
| sort_order | int | | | |

> Además existe la tabla técnica `migrations` (nombre del archivo aplicado y fecha), que usa `database/migrate.php`.

---

## Roles y permisos iniciales

| Módulo | Permisos |
|---|---|
| Productos | `products.view`, `products.create`, `products.update`, `products.delete` |
| Catálogo | `categories.manage`, `brands.manage`, `types.manage` (crear, renombrar, unir y eliminar tipos) |
| Contenido | `hero.manage`, `clients.manage` |
| Contenido | `locations.manage` (ubicaciones y mapas) |
| Sistema | `settings.manage` (logo, WhatsApp y colores) |

| Rol | Permisos |
|---|---|
| Administrador (`admin`) | Todos |
| Editor (`editor`) | `products.view`, `products.create`, `products.update`, `hero.manage`, `clients.manage` |

---

## De dónde salió cada tabla

| Antes (escrito a mano) | Tabla(s) |
|---|---|
| `BR` en `data.js` | `brands` |
| `SECS` en `data.js` (`app: 1`) | `categories` (hijas de *Productos de aplicación*) |
| `PO`, `PA`, `CG`… y el campo *tipo* | `product_types` |
| `P` / `m(...)` en `data.js` | `products` |
| Campo *marca* (incluye `"A / B"`) | `brands` + `product_brands` |
| Arreglo de fotos | `product_images` |
| `BANNERS` en `config.js` | `category_banners` |
| `WA_NUMBER` en `config.js` | `site_settings` |
| `VIDEO`, `POSTER` en `config.js` | `hero_slides` (banner de tipo video) |
| Barra `#ann` en `index.html` | `announcements` |
| Carrusel `#inicio` en `index.html` | `hero_slides` + `hero_slide_images` |
| Sección `#clientes` | `client_photos` |
| Sección `#eventos` | `events` + `venues` + `participants` + `event_participants` |
