// ============================================================
// CART.JS — Carrito guardado en el navegador (localStorage) y
// envío del pedido por WhatsApp. El carrito NO se guarda en la base de datos.
// ============================================================
// cart: { idProducto: cantidad }
let cart = {};
// Recupera el carrito guardado en el navegador
try {
  cart = JSON.parse(localStorage.getItem("elbarber-cart3") || "{}");
} catch (e) {}
// Guarda el carrito en el navegador
const save = () => {
  try {
    localStorage.setItem("elbarber-cart3", JSON.stringify(cart));
  } catch (e) {}
};
// Enlace de WhatsApp con el texto ya escrito
const wa = (x) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(x)}`;
// Llena la estructura del mensaje (panel → Configuración) con los datos del carrito.
// Variables: {nombre} {productos} {total} {articulos} {por_confirmar}.
// Un renglón cuyas variables quedan vacías se quita (ej. "*Cliente:* {nombre}" sin nombre).
// drop: variables cuyo renglón se quita completo (sin precios: {total} y {por_confirmar}).
const fillTemplate = (tpl, vals, drop = []) =>
  tpl
    .replace(/\r/g, "")
    .split("\n")
    .flatMap((line) => {
      const keys = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      if (keys.some((k) => drop.includes(k))) return [];
      if (keys.length && keys.every((k) => !vals[k])) return [];
      return [line.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m))];
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
const DEFAULT_CART_TEMPLATE =
  "Hola, Distribuidora El Barber 👋\nVi estos productos en su página web y quiero consultar disponibilidad.\n\n*Cliente:* {nombre}\n\n*Productos* ({articulos})\n{productos}\n\n*Total: {total}*\n{por_confirmar}\n\n¡Gracias!";
// Arma el mensaje del carrito que recibe el vendedor (productos, nombre del cliente y,
// si está activado en el panel, precios y total)
const msg = (ids) => {
  let tot = 0,
    n = 0,
    q = 0;
  const nm = $("#nombre").value.trim();
  const l = ids.map((i) => {
    const p = byId(i),
      c = cart[i];
    n += c;
    const nx = p.n + (p.b && !p.n.toLowerCase().includes(p.b.toLowerCase()) ? ` (${p.b})` : "");
    if (!CART_SHOW_PRICES) return `• ${c} × ${nx}`;
    if (p.p == null) {
      q++;
      return `• ${c} × ${nx} — precio por confirmar`;
    }
    tot += p.p * c;
    return `• ${c} × ${nx}${c > 1 ? ` (${m0(p.p)} c/u)` : ""} — ${m0(p.p * c)}`;
  });
  return fillTemplate(CART_TEMPLATE || DEFAULT_CART_TEMPLATE, {
    nombre: nm,
    productos: l.join("\n"),
    total: money(tot),
    articulos: `${n} ${n === 1 ? "artículo" : "artículos"}`,
    por_confirmar: q ? `Precio por confirmar: ${q} ${q === 1 ? "producto" : "productos"}.` : "",
  }, CART_SHOW_PRICES ? [] : ["total", "por_confirmar"]);
};
// Dibuja el carrito: lista, total, contador y enlace de envío por WhatsApp
function cartUI() {
  const ids = Object.keys(cart).filter((i) => byId(i));
  let tot = 0,
    cnt = 0,
    q = 0;
  $("#items").innerHTML = ids.length
    ? ids
        .map((i) => {
          const p = byId(i);
          cnt += cart[i];
          if (p.p == null) q++;
          else tot += p.p * cart[i];
          return `<div class="it"><img src="${esc(p.i || LOGO)}" alt=""><div><b>${esc(p.n)}</b><br><small>${p.p == null ? "Precio por confirmar" : money(p.p)}</small><br><span class="qty"><button data-m="${i}" aria-label="Quitar uno">−</button><span>${cart[i]}</span><button data-p="${i}" aria-label="Agregar uno">+</button></span></div></div>`;
        })
        .join("")
    : `<p class="empty">Tu carrito está vacío. Agrega los productos que quieres consultar.</p>`;
  if ($("#n").textContent != cnt) {
    $("#n").classList.remove("bp");
    void $("#n").offsetWidth;
    $("#n").classList.add("bp");
  }
  $("#n").textContent = cnt;
  $("#total").textContent = money(tot);
  {
    const s = $("#send");
    s.setAttribute("aria-disabled", !ids.length);
    s.href = ids.length ? wa(msg(ids)) : "#";
  }
  $("#quote").textContent = q ? `${q} ${q === 1 ? "producto" : "productos"} con precio por confirmar.` : "";
}
// Abre o cierra el panel del carrito
const setCart = (on) => {
  $("#cart").classList.toggle("on", on);
  $("#scrim").classList.toggle("on", on);
  $("#cart").setAttribute("aria-hidden", !on);
};
// Agrega piezas de un producto al carrito
const add = (id, n = 1) => {
  cart[id] = (cart[id] || 0) + n;
  save();
  cartUI();
};
// Quita una pieza (si llega a 0 sale del carrito)
const removeOne = (id) => {
  cart[id]--;
  if (cart[id] <= 0) delete cart[id];
  save();
  cartUI();
};
