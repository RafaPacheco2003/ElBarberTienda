// ============================================================
// API.JS — Pide los datos al backend (carpeta api/) y los deja listos
// con la misma forma que usaba antes la página (P, SECS, BR, BANNERS…).
// ============================================================
const API_URL = "api";
// Logo del negocio (encabezado, pie y respaldo cuando un producto no tiene foto). Se cambia en el panel.
let LOGO = "assets/images/logo/logo.png";

// Datos de la página (se llenan en loadSiteData)
let P = [], // productos: { id, c sección, n nombre, b marca, t tipo, p precio, i foto, imgs, d descripción, f destacado, po precio antes }
  SECS = [], // secciones en orden: { n nombre, app producto de aplicación, sub subcategoría (va con sangría) }
  BR = [], // marcas de la franja: { n nombre, i logo, l fondo blanco }
  BANNERS = [], // "Compra por categoría": { c sección, t título, img foto, w ancho }
  HERO = [], // banners del carrusel
  CLIENTS = [], // fotos de clientes
  EVENTS = [], // eventos próximos
  LOCATIONS = [], // ubicaciones con mapa
  ANNOUNCEMENTS = [], // textos de la barra roja
  WA_NUMBER = "",
  WA_MESSAGE = "Hola, quiero informes de sus productos.", // mensaje de los botones de WhatsApp
  CART_TEMPLATE = "", // estructura del mensaje del carrito (panel → Configuración)
  CART_SHOW_PRICES = false; // ¿el mensaje del carrito lleva precios y total? (panel → Configuración)

// Ayudas para saber si un producto es de aplicación.
// HAS_APP: existe una categoría que agrupa subcategorías ("APP"). Si no, "APP" apunta a la categoría APP_NAME.
let secApp = {},
  HAS_APP = false,
  APP_NAME = "";
const inApp = (p) => secApp[p.c];

// GET a la API; si falla lanza un error
const apiGet = (path) =>
  fetch(`${API_URL}/${path}`, { headers: { Accept: "application/json" } }).then((r) => {
    if (!r.ok) throw new Error(`API ${path}: ${r.status}`);
    return r.json();
  });

async function loadSiteData() {
  const [products, categories, banners, brands, slides, clients, settings, announcements, events, locations] = await Promise.all(
    ["products", "categories", "category-banners", "brands", "hero-slides", "clients", "settings", "announcements", "events", "locations"].map((p) =>
      // Si una sección opcional falla, la tienda sigue funcionando sin ella
      p === "locations" ? apiGet(p).catch(() => []) : apiGet(p),
    ),
  );

  // La categoría que agrupa a otras es "Productos de aplicación" (en la página se identifica como "APP")
  const isParent = (c) => categories.some((h) => h.parentId === c.id);
  const parent = categories.find(isParent);
  const keyOf = (id) => {
    const c = categories.find((x) => x.id === id);
    return !c ? "Todos" : c === parent ? "APP" : c.name;
  };

  SECS = categories
    .filter((c) => !isParent(c))
    .map((c) => ({ n: c.name, app: !!parent && c.parentId === parent.id, sub: c.parentId != null }));
  secApp = Object.fromEntries(SECS.map((s) => [s.n, s.app]));

  P = products.map((p) => {
    const imgs = p.images.map((x) => x.url);
    return {
      id: p.id,
      c: p.category.name,
      n: p.name,
      b: p.brands.map((x) => x.name).join(" / "),
      t: p.type ? p.type.name : "",
      p: p.price,
      i: imgs[0] || "",
      imgs,
      d: p.description || "",
      f: p.isFeatured ? 1 : 0,
      po: p.compareAtPrice,
    };
  });

  BR = brands.filter((b) => b.showInMarquee && b.logoUrl).map((b) => ({ n: b.name, i: b.logoUrl, l: b.logoNeedsBg ? 1 : 0 }));
  BANNERS = banners.map((b) => ({ c: b.categoryId == null ? "Todos" : keyOf(b.categoryId), t: b.title, img: b.imageUrl, w: b.isWide ? 1 : 0 }));
  HERO = slides.map((s) => ({ ...s, ctaKey: s.ctaCategoryId != null ? keyOf(s.ctaCategoryId) : null }));
  CLIENTS = clients;
  EVENTS = events;
  LOCATIONS = locations;
  HAS_APP = !!parent;
  APP_NAME = parent ? parent.name : (categories.find((c) => c.slug === "productos-de-aplicacion") || {}).name || "";
  ANNOUNCEMENTS = announcements;
  WA_NUMBER = settings.whatsappNumber || "";
  WA_MESSAGE = settings.whatsappMessage || WA_MESSAGE;
  CART_TEMPLATE = settings.cartTemplate || "";
  CART_SHOW_PRICES = !!settings.cartShowPrices;
  applyTheme(settings.theme);
  applyLogo(settings.logoUrl);
}

// Colores del tema activo: variables CSS (--red, --dark…). Se guardan para pintarlos de inmediato la próxima visita.
function applyTheme(vars) {
  if (!vars) return;
  Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  try {
    localStorage.setItem("elbarber-theme", JSON.stringify(vars));
  } catch (e) {}
}
function applyLogo(url) {
  if (!url) return;
  LOGO = url;
  document.querySelectorAll(".site-logo").forEach((i) => i.getAttribute("src") !== url && (i.src = url));
  try {
    localStorage.setItem("elbarber-logo", url);
  } catch (e) {}
}
// El logo de la visita anterior se pone de inmediato (sin esperar a la API)
try {
  const savedLogo = localStorage.getItem("elbarber-logo");
  if (savedLogo && /^(assets|uploads)\/[\w\/.-]+$/.test(savedLogo)) applyLogo(savedLogo);
} catch (e) {}
