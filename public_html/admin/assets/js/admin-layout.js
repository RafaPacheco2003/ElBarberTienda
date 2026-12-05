// ============================================================
// ADMIN-LAYOUT.JS — Revisa la sesión, dibuja el menú lateral según
// los permisos del usuario y ofrece avisos (toast) y escape de HTML.
// ============================================================
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITE = "../"; // las rutas de imágenes de la BD son relativas a la raíz del sitio

const NAV = [
  { href: "index.html", label: "Inicio" },
  { href: "products.html", label: "Productos", perm: "products.view" },
  { href: "categories.html", label: "Categorías", perm: "categories.manage" },
  { href: "brands.html", label: "Marcas", perm: "brands.manage" },
  { href: "hero.html", label: "Carrusel portada", perm: "hero.manage" },
  { href: "clients.html", label: "Fotos de clientes", perm: "clients.manage" },
];

function toast(text, bad = false) {
  let t = $("#toast");
  if (!t) document.body.insertAdjacentHTML("beforeend", '<div id="toast"></div>'), (t = $("#toast"));
  t.textContent = text;
  t.className = "on" + (bad ? " bad" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ""), 3000);
}

// Devuelve el usuario con sus permisos; si no hay sesión manda a login.html
async function requireUser() {
  const { user, csrfToken } = await AdminApi.get("auth/me");
  AdminApi.setCsrf(csrfToken);
  const page = location.pathname.split("/").pop() || "index.html";
  const can = (p) => !p || user.permissions.includes(p);
  $("#side").innerHTML =
    `<div class="logo"><img src="../assets/images/logo/logo.png" alt=""> EL BARBER · PANEL</div>` +
    NAV.filter((n) => can(n.perm))
      .map((n) => `<a href="${n.href}"${n.href === page ? ' class="on"' : ""}>${n.label}</a>`)
      .join("") +
    `<a href="../" target="_blank">Ver sitio ↗</a>` +
    `<div class="who">${esc(user.name)}<br><span>${esc(user.role)}</span><button class="btn ln sm" id="logout">Cerrar sesión</button></div>`;
  $("#logout").onclick = async () => {
    await AdminApi.post("auth/logout").catch(() => {});
    location.href = "login.html";
  };
  user.can = can;
  return user;
}
