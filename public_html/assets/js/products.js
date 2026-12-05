// ============================================================
// PRODUCTS.JS — Tienda: tarjetas, listado con filtros, scroll infinito
// y ficha ampliada del producto (ventana emergente con galería).
// ============================================================
// byId = producto por su id
const byId = (i) => P.find((x) => x.id == i);
// ---------- Estado de la tienda ----------
// cat: sección activa · term: texto buscado · sort: orden · ft / fb: filtro por tipo / por marca
let cat = "Todos",
  term = "",
  sort = "",
  ft = "",
  fb = "";
// HTML de la foto de un producto
const pic = (p) =>
  p.i
    ? `<img src="${esc(p.i)}" alt="${esc(p.n)}" loading="lazy">`
    : `<img class="lg" src="${LOGO}" alt="Foto próximamente">`;
// HTML del precio ('Consultar precio' si el producto no tiene)
const priceH = (p) =>
  p.p == null
    ? `<span class="price q">Consultar precio</span>`
    : `<span class="price">${p.po > p.p ? `<s class="was">$${p.po.toLocaleString("es-MX")}</s> ` : ""}${money(p.p)}</span>`;
// Descripción con formato: respeta los saltos de línea.
// Un renglón vacío separa párrafos; los renglones que empiezan con "*", "-" o un número
// (ej. "* 1 ANTARCTICA" o "01 GUMGUM") se muestran como lista.
const fmtDesc = (d) =>
  (d || "")
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((x) => x.trim()).filter(Boolean))
    .filter((L) => L.length)
    .map((L) => {
      const isItem = (x) => /^([*\-•]\s*|\d{1,3}\s+)/.test(x);
      const head = !isItem(L[0]) && L.length > 1 && L.slice(1).every(isItem) ? L.shift() : null;
      if (L.length > 1 && L.every(isItem))
        return (
          (head ? `<p class="dh">${escH(head)}</p>` : "") +
          `<ul class="dl">${L.map((x) => `<li>${escH(x.replace(/^[*\-•]\s*/, "").replace(/\.$/, ""))}</li>`).join("")}</ul>`
        );
      if (L.length === 1 && /:$/.test(L[0])) return `<p class="dh">${escH(L[0])}</p>`;
      return `<p>${(head ? [head, ...L] : L).map(escH).join("<br>")}</p>`;
    })
    .join("");
// ---------- Tarjetas y listado ----------
// shown = cuántos productos se muestran (se cargan de 12 en 12 al bajar: scroll infinito)
// lista = productos que cumplen la búsqueda/filtros actuales
let shown = 12,
  lista = [];
// Tarjeta de producto. Si el producto tiene 2 fotos, la segunda aparece al pasar el cursor
const ADD = "Comprar";
const card = (p, k) =>
  `<article class="card rv" style="--d:${(k % 4) * 0.07}s"><button class="ph" data-v="${p.id}" aria-label="Ver ${esc(p.n)}">${p.f ? `<span class="tag r">Más vendido</span>` : ""}${pic(p)}${p.imgs.length > 1 ? `<img class="h2" src="${esc(p.imgs[1])}" alt="" loading="lazy"><span class="nph">${p.imgs.length} fotos</span>` : ""}</button><div class="bd"><span class="mu">${esc(p.b || p.c)}</span><h3 data-v="${p.id}">${esc(p.n)}</h3>${priceH(p)}<button class="add" data-id="${p.id}">${ADD}</button></div></article>`;
// Dibuja el listado aplicando sección, filtros de tipo/marca, búsqueda y orden
function grid() {
  setTimeout(rv, 0);
  const base = P.filter((p) => cat === "Todos" || (cat === "APP" ? inApp(p) : p.c === cat));
  const uq = (k) => [...new Set(base.map((p) => p[k]).filter(Boolean))];
  const fill = (id, arr, cur, all) => {
    const s = $(id);
    s.parentElement.hidden = arr.length < 2;
    s.innerHTML =
      `<option value="">${all}</option>` +
      arr.map((x) => `<option${x === cur ? " selected" : ""}>${esc(x)}</option>`).join("");
  };
  fill("#sft", uq("t"), ft, "Todos");
  fill("#sfb", uq("b"), fb, "Todas");
  let l = base.filter(
    (p) => (!ft || p.t === ft) && (!fb || p.b === fb) && (p.n + p.d + p.c + p.b + p.t).toLowerCase().includes(term),
  );
  if (sort) l = [...l].sort((a, b) => (sort === "a" ? (a.p ?? 1e9) - (b.p ?? 1e9) : (b.p ?? -1) - (a.p ?? -1)));
  $("#t").textContent = cat === "Todos" ? "Todos los productos" : cat === "APP" ? "Productos de aplicación" : cat;
  lista = l;
  $("#c").textContent = l.length + (l.length === 1 ? " producto" : " productos");
  $("#g").innerHTML = l.length
    ? l.slice(0, shown).map(card).join("")
    : `<p class="empty">No encontramos productos con esa búsqueda.</p>`;
  $("#more").hidden = l.length <= shown;
}
// Scroll infinito: agrega los siguientes 12 productos (sin volver a dibujar los que ya están)
function more() {
  if (shown >= lista.length) return;
  $("#g").insertAdjacentHTML("beforeend", lista.slice(shown, shown + 12).map(card).join(""));
  shown += 12;
  $("#more").hidden = lista.length <= shown;
  setTimeout(rv, 0);
}
// Cuando el final de la lista está a menos de 600px de la pantalla, carga más solo.
// Repite mientras siga cerca (pantallas grandes donde 12 productos no llenan la vista).
function autoMore() {
  const fin = $("#more");
  let n = 0;
  while (!$("#store").hidden && !fin.hidden && fin.getBoundingClientRect().top < innerHeight + 600 && n++ < 10) more();
}
// ---------- Ficha ampliada del producto ----------
// Si tiene varias fotos: foto grande + miniaturas + flechas (y deslizar en celular)
let gal = { F: [], k: 0 };
function view(id) {
  const p = byId(id),
    F = p.imgs.length ? p.imgs : [LOGO],
    many = F.length > 1;
  $("#dlg").innerHTML =
    `<div class="dm"><div class="gal${p.imgs.length ? "" : " nf"}"><div class="gm"><img class="main" src="${esc(F[0])}" alt="${esc(p.n)}">${many ? `<button class="ga prev" data-g="-1" aria-label="Foto anterior">‹</button><button class="ga next" data-g="1" aria-label="Foto siguiente">›</button><span class="gc">1 / ${F.length}</span>` : ""}</div>${many ? `<div class="thumbs">${F.map((f, k) => `<img src="${esc(f)}" data-th="${k}" alt="Foto ${k + 1}"${k ? "" : ' class="on"'}>`).join("")}</div>` : ""}</div><div class="t"><button class="x" data-x aria-label="Cerrar">×</button><span class="mu">${esc(p.c)}${p.t ? " · " + esc(p.t) : ""}${p.b ? " · " + esc(p.b) : ""}</span><h2>${esc(p.n)}</h2><div class="desc">${fmtDesc(p.d)}</div>${priceH(p)}<button class="add" data-id="${p.id}">Agregar al carrito</button></div></div>`;
  gal = { F, k: 0 };
  $("#dlg").showModal();
}
// Cambia la foto visible de la ficha
function galGo(k) {
  const g = $("#dlg .gal");
  if (!g || gal.F.length < 2) return;
  gal.k = (k + gal.F.length) % gal.F.length;
  g.querySelector(".main").src = gal.F[gal.k];
  g.querySelector(".gc").textContent = `${gal.k + 1} / ${gal.F.length}`;
  g.querySelectorAll(".thumbs img").forEach((x, n) => {
    x.classList.toggle("on", n === gal.k);
    if (n === gal.k) x.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
}
