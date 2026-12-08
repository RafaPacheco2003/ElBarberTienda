// ============================================================
// APP.JS — Arranque del panel (una sola página).
// El menú lateral se queda fijo; al cambiar de sección solo se
// dibuja el contenido. Mientras llegan los datos se ve un esqueleto.
// ============================================================
let navToken = 0;
// Sección abierta. Si la página devuelve { update }, al cambiar solo los parámetros
// de la dirección (ej. #/categorias → #/categorias?id=3) se redibuja sin volver a cargar.
let active = null;

async function navigate() {
  const user = await requireUser();
  const want = NAV.find((n) => n.route === currentRoute()) || NAV[0];
  const item = user.can(want.perm) ? want : NAV[0];
  if (active?.route === item.route && active.update) {
    document.body.classList.remove("nav-open");
    return active.update();
  }
  active = null;
  const token = ++navToken;

  $$("#side a[data-route]").forEach((a) => a.classList.toggle("on", a.dataset.route === item.route));
  document.body.classList.remove("nav-open");
  document.title = `${item.label} · Panel El Barber`;

  const main = $("#main");
  main.onclick = null; // cada página pone sus propios clics
  main.innerHTML = skeleton(["categorias", "", "ajustes"].includes(item.route) ? "cards" : "table");
  scrollTo(0, 0);
  try {
    const page = await Pages[item.page]();
    if (token === navToken) {
      active = { route: item.route, update: page?.update };
      main.classList.remove("fade");
      void main.offsetWidth;
      main.classList.add("fade");
    }
  } catch (e) {
    if (token !== navToken) return;
    main.innerHTML = `<div class="card empty"><b>No se pudo cargar esta sección</b>${esc(e.message)}<p><button class="btn ln" onclick="navigate()">Reintentar</button></p></div>`;
  }
}

(async () => {
  // Barra superior y menú en celular
  $("#topbar").innerHTML = `<button id="menu" aria-label="Abrir menú">${icon("menu")}</button><img class="site-logo" src="${esc(img(Brand.logo()))}" alt=""><b>EL BARBER · PANEL</b><a class="tb-store" href="../" target="_blank" rel="noopener">${icon("ext")}<span>Ver tienda</span></a>`;
  $("#menu").onclick = () => document.body.classList.add("nav-open");
  $(".scrim-nav").onclick = () => document.body.classList.remove("nav-open");

  // Sombra en la barra fija cuando ya se hizo scroll
  addEventListener("scroll", () => $$(".sticky").forEach((s) => s.classList.toggle("stuck", scrollY > 8)), { passive: true });

  const user = await requireUser().catch(() => null);
  if (!user) return void location.replace("login.html"); // por si algo falla al revisar la sesión
  // Precarga en segundo plano lo que usan las secciones: al entrar ya está listo
  AdminApi.prefetch(
    [
      user.can("products.view") && "admin/products",
      "admin/categories",
      "admin/brands",
      "product-types",
      user.can("types.manage") && "admin/product-types",
      user.can("hero.manage") && "admin/hero-slides",
      user.can("hero.manage") && "events",
      user.can("clients.manage") && "admin/clients",
      user.can("settings.manage") && "admin/settings",
      user.can("locations.manage") && "admin/locations",
      user.can("settings.manage") && "admin/themes",
    ].filter(Boolean),
  );
  addEventListener("hashchange", navigate);
  navigate();
})().catch(() => {});
