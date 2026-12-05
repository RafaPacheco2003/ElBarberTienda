// ============================================================
// CATEGORIES.JS — Menú lateral de la tienda, banners de
// "Compra por categoría" en la portada y secciones del pie de página.
// ============================================================
// Nombres de las secciones, en el orden de la base de datos
const cats = () => SECS.map((s) => s.n);
// Cuántos productos tiene una sección ("Todos", "APP" o el nombre)
const countIn = (k) => (k === "Todos" ? P.length : k === "APP" ? P.filter(inApp).length : P.filter((p) => p.c === k).length);
// Menú lateral de categorías (las subcategorías van con sangría)
function menu() {
  const bt = (k, l, c) =>
    `<button class="cat ${c || ""}" data-c="${esc(k)}" aria-pressed="${k === cat}">${esc(l)}<small>${countIn(k)}</small></button>`;
  $("#cats").innerHTML =
    `<h3>Categorías</h3>` +
    bt("Todos", "Todos") +
    (HAS_APP ? bt("APP", "Productos de aplicación") : "") +
    SECS.map((s) => bt(s.n, s.n, s.sub ? "in2" : "")).join("");
}
// Banners de "Compra por categoría" (tabla category_banners)
function home() {
  $("#cbn").innerHTML = BANNERS.map(
    (b, k) =>
      `<a href="#tienda" data-c="${esc(b.c)}" class="rv${b.w ? " w" : ""}" style="--d:${(k % 4) * 0.06}s"><img src="${esc(b.img)}" alt="" loading="lazy"><span><small>${countIn(b.c)} productos</small><b>${esc(b.t)}</b><i>Ver productos</i></span></a>`,
  ).join("");
}
// Botones de secciones en el pie de página
function footerSections() {
  $("#fsec").innerHTML = cats()
    .map((c) => `<button class="fsb" data-c="${esc(c)}">${esc(c)}</button>`)
    .join("");
}
