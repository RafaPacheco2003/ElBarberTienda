// ============================================================
// BRANDS.JS — Mosaico "Algunas de las marcas que manejamos".
// ============================================================
// Todas las marcas distintas de los productos (sin "Genérico") más las de la franja
function allBrandNames() {
  const marcas = new Set(P.flatMap((p) => (p.b || "").split(" / ").map((x) => x.trim())).filter((x) => x && x !== "Genérico"));
  BR.forEach((b) => marcas.add(b.n));
  return marcas;
}
// Dibuja los logos; el último recuadro dice "+N marcas más" (las que no tienen logo en la franja).
// l = 1 → logo oscuro sobre fondo blanco; si no, fondo negro
function renderBrands() {
  const mas = allBrandNames().size - BR.length;
  $("#brands").innerHTML =
    BR.map(
      (b, k) =>
        `<div class="rv${b.l ? " lt" : ""}" style="--d:${(k % 6) * 0.05}s"><img src="${esc(b.i)}" alt="${esc(b.n)}" loading="lazy"></div>`,
    ).join("") +
    (mas > 0
      ? `<a class="rv mas" href="#tienda" data-c="Todos" style="--d:${(BR.length % 6) * 0.05}s"><b>+${mas}</b><span>marcas más</span></a>`
      : "");
}
