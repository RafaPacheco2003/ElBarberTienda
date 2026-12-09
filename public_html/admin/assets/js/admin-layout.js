// ============================================================
// ADMIN-LAYOUT.JS — Sesión, menú lateral con permisos, íconos,
// avisos (toast), confirmaciones y ayudas comunes del panel.
// ============================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SITE = "../"; // las rutas de imágenes de la BD son relativas a la raíz del sitio
const img = (url) => (url ? SITE + url : "");

// ---------- Íconos (trazos SVG) ----------
const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7a9.8 9.8 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.2 1.1 6.1L12 16.8 6.5 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  dollar: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  logout: '<path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  pin: '<path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
};
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// Secciones del panel. El panel es una sola página: la dirección cambia a #/productos, #/categorias…
// y solo se vuelve a dibujar el contenido; el menú lateral se queda.
const NAV = [
  { route: "", label: "Inicio", icon: "home", page: "dashboard" },
  { route: "productos", label: "Productos", icon: "box", perm: "products.view", page: "products" },
  { route: "categorias", label: "Categorías", icon: "folder", perm: "categories.manage", page: "categories" },
  { route: "tipos", label: "Tipos", icon: "layers", perm: "types.manage", page: "types" },
  { route: "marcas", label: "Marcas", icon: "tag", perm: "brands.manage", page: "brands" },
  { route: "portada", label: "Portada", icon: "layout", perm: "hero.manage", page: "hero" },
  { route: "clientes", label: "Clientes", icon: "users", perm: "clients.manage", page: "clients" },
  { route: "ubicaciones", label: "Ubicaciones", icon: "pin", perm: "locations.manage", page: "locations" },
  { route: "ajustes", label: "Configuración", icon: "gear", perm: "settings.manage", page: "settings" },
  // Fuera del menú: se entra tocando tu nombre abajo a la izquierda
  { route: "cuenta", label: "Mi cuenta", icon: "lock", page: "account", hidden: true },
];
const Pages = {}; // cada archivo de página registra aquí su función: Pages.products = async () => {…}
const link = (route, query = {}) => {
  const q = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== "" && v != null)).toString();
  return `#/${route}${q ? "?" + q : ""}`;
};
const currentRoute = () => location.hash.replace(/^#\/?/, "").split("?")[0];

// ---------- Avisos ----------
function toast(text, bad = false) {
  let t = $("#toast");
  if (!t) document.body.insertAdjacentHTML("beforeend", '<div id="toast" role="status"></div>'), (t = $("#toast"));
  t.innerHTML = icon(bad ? "x" : "check") + esc(text);
  t.className = "on" + (bad ? " bad" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.className = ""), bad ? 6000 : 2800); // los errores se quedan más tiempo
}

// Ventana de confirmación (en lugar del confirm() del navegador). Devuelve una promesa true/false.
function confirmBox(title, text, okLabel = "Eliminar") {
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    d.className = "modal";
    d.innerHTML = `<div class="mb"><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
      <div class="df"><button class="btn ln" value="no">Cancelar</button><button class="btn red" value="yes">${esc(okLabel)}</button></div>`;
    document.body.append(d);
    d.onclick = (e) => {
      const v = e.target.closest("button")?.value;
      if (v || e.target === d) d.close(v || "no");
    };
    d.onclose = () => {
      resolve(d.returnValue === "yes");
      d.remove();
    };
    d.showModal();
    $("button[value=yes]", d).focus();
  });
}

// ---------- Ayudas ----------
const money = (n) => (n == null ? "" : "$" + Number(n).toLocaleString("es-MX"));
// Filtros y selección guardados en la dirección (#/productos?cat=3&photo=none)
const params = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));
const paramsUrl = (obj) => {
  const q = new URLSearchParams(Object.entries(obj).filter(([, v]) => v !== "" && v != null && v !== false)).toString();
  return `#/${currentRoute()}${q ? "?" + q : ""}`;
};
// setParams: cambia la dirección SIN crear un paso en el historial (filtros, búsqueda…)
const setParams = (obj) => history.replaceState(history.state, "", paramsUrl(obj));

// Botón "atrás" del celular o del navegador con una ventana abierta (editor, confirmación…):
// cierra la ventana y te deja en la misma sección, en lugar de mandarte a la sección anterior.
(() => {
  const open = []; // ventanas abiertas, cada una con su paso en el historial
  let skip = 0; // pasos que quitamos nosotros al cerrar una ventana con su botón
  const showModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    showModal.call(this);
    if (open.includes(this)) return;
    // Si una ventana se quitó al redibujar la página, la nueva usa su mismo paso del historial
    const stale = open.findIndex((d) => !d.isConnected || !d.open);
    if (stale >= 0) open.splice(stale, 1, this);
    else {
      history.pushState({ ...(history.state || {}), dlg: true }, "", location.href);
      open.push(this);
    }
    this.addEventListener(
      "close",
      () => {
        const i = open.indexOf(this);
        if (i < 0) return; // la cerró el botón "atrás": su paso ya no está
        open.splice(i, 1);
        skip++;
        history.back(); // quita el paso que agregamos al abrirla
      },
      { once: true },
    );
  };
  addEventListener("popstate", (e) => {
    if (skip) return void skip--;
    const d = open.pop();
    if (d) {
      e.stopImmediatePropagation();
      d.close();
    }
  });
})();
function timeAgo(dateText) {
  const s = (Date.now() - new Date(dateText.replace(" ", "T") + "Z").getTime()) / 1000;
  if (s < 60) return "hace un momento";
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `hace ${Math.floor(s / 86400)} d`;
  return new Date(dateText.replace(" ", "T")).toLocaleDateString("es-MX");
}
// Ejecuta una acción mostrando el resultado en un aviso
async function run(fn, okText = "Listo") {
  try {
    const r = await fn();
    if (okText) toast(okText);
    return r;
  } catch (err) {
    toast(err.message, true);
    throw err;
  }
}
// Revisa la imagen antes de subirla (el servidor lo vuelve a revisar)
const MAX_IMAGE_MB = 5;
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
function imageProblem(file) {
  const ext = (file.name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || "";
  if (file.type === "image/svg+xml" || ext === "svg") return "Los logos SVG no se aceptan por seguridad. Expórtalo como PNG (con fondo transparente).";
  if (!IMAGE_EXTENSIONS.includes(ext)) return `“${file.name}” no tiene extensión .jpg, .jpeg, .png o .webp.`;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return `“${file.name}” no es JPG, PNG o WEBP.`;
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `La imagen pesa ${(file.size / 1048576).toFixed(1)} MB; el máximo es ${MAX_IMAGE_MB} MB.`;
  return null;
}
// Fotos del celular: pueden venir sin extensión en el nombre, en HEIC (iPhone) o muy pesadas.
// Si hace falta, se redibuja en el navegador como JPG (o WEBP si tiene transparencia) de máx. 2400 px.
const IMAGE_ACCEPT = "image/*"; // "image/*" = el celular ofrece Galería y Cámara (con extensiones abre solo "Archivos")
const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_SIDE = 2400;
const TARGET_MB = 1.9; // algunos servidores solo aceptan 2 MB por archivo; así además la tienda carga rápido
async function prepareImage(file) {
  if (!file) return file;
  const ext = (file.name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || "";
  if (file.type === "image/svg+xml" || ext === "svg") throw new Error(imageProblem(file));
  const base = (file.name.replace(/\.[^.]+$/, "") || "foto").slice(0, 80);
  const okType = IMAGE_TYPES[file.type];
  if (okType && file.size <= TARGET_MB * 1048576) {
    // Solo le falta (o trae mal) la extensión: se corrige el nombre
    return IMAGE_EXTENSIONS.includes(ext) ? file : new File([file], `${base}.${okType}`, { type: file.type });
  }
  // Hay que convertirla: se dibuja en un canvas
  let src;
  try {
    src = await createImageBitmap(file);
  } catch (e) {
    src = await new Promise((ok, bad) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = bad;
      im.src = URL.createObjectURL(file);
    }).catch(() => null);
  }
  if (!src) {
    throw new Error(/hei[cf]/i.test(file.type + ext)
      ? "Esta foto está en formato HEIC y este navegador no la puede leer. En el iPhone: Ajustes → Cámara → Formatos → “Más compatible”, o envíatela como JPG."
      : `“${file.name}” no es una imagen que se pueda usar. Usa JPG, PNG o WEBP.`);
  }
  const alpha = file.type === "image/png" || file.type === "image/webp";
  let blob = null;
  // Se baja calidad y, si no alcanza, tamaño, hasta quedar por debajo de TARGET_MB
  for (const side of [MAX_SIDE, 1800, 1400]) {
    const k = Math.min(1, side / Math.max(src.width, src.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(src.width * k), height: Math.round(src.height * k) });
    const g = c.getContext("2d");
    if (!alpha) (g.fillStyle = "#fff"), g.fillRect(0, 0, c.width, c.height);
    g.drawImage(src, 0, 0, c.width, c.height);
    const encode = (type, q) => new Promise((ok) => c.toBlob(ok, type, q));
    for (const q of [0.86, 0.75, 0.62]) {
      blob = alpha ? await encode("image/webp", q) : await encode("image/jpeg", q);
      if (alpha && blob?.type !== "image/webp") blob = await encode("image/png"); // Safari viejo: sin WEBP
      if (blob && blob.size <= TARGET_MB * 1048576) break;
    }
    if (blob && blob.size <= TARGET_MB * 1048576) break;
  }
  if (!blob || !IMAGE_TYPES[blob.type]) throw new Error("No se pudo preparar la imagen. Intenta con otra.");
  return new File([blob], `${base}.${IMAGE_TYPES[blob.type]}`, { type: blob.type });
}
// Cuadro para soltar o elegir una imagen (clic = abre el selector de archivos)
function dropZone(el, onFile) {
  // El input cubre toda la zona (invisible): el clic del usuario cae directo en él y el navegador abre
  // el selector de archivos. Abrirlo por código (input.click() en un input oculto) falla en Safari y a veces en Chrome.
  const input = Object.assign(document.createElement("input"), { type: "file", accept: IMAGE_ACCEPT, className: "drop-input", title: "" });
  input.setAttribute("aria-label", "Elegir imagen");
  el.append(input);
  const pick = async (raw) => {
    let file;
    try {
      file = await prepareImage(raw);
    } catch (e) {
      return toast(e.message, true);
    }
    const problem = imageProblem(file);
    if (problem) return toast(problem, true);
    onFile(file);
  };
  input.onchange = () => {
    if (input.files[0]) pick(input.files[0]);
    input.value = ""; // permite volver a elegir el mismo archivo
  };
  el.ondragover = (e) => (e.preventDefault(), el.classList.add("over"));
  el.ondragleave = () => el.classList.remove("over");
  el.ondrop = (e) => {
    e.preventDefault();
    el.classList.remove("over");
    if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]);
  };
}
// Ordenar: cada elemento lleva data-sort="id", un asa [data-grip] y flechas [data-move="-1|1"].
// - Computadora: se arrastra desde cualquier parte del elemento (menos sus botones y campos).
// - Celular: se arrastra desde el asa (el resto deja mover la página) o se usan las flechas.
// Cuando el orden cambia llama a onEnd(ids) con los ids en el nuevo orden.
function sortable(list, onEnd) {
  const ids = () => [...list.querySelectorAll(":scope > [data-sort]")].map((x) => +x.dataset.sort);
  list.addEventListener("dragstart", (e) => e.target.closest?.("[data-sort]") && e.preventDefault()); // sin el arrastre nativo de enlaces
  // Flechas: mover uno a la izquierda / derecha
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-move]");
    const item = b?.closest("[data-sort]");
    if (!item || item.parentElement !== list) return;
    e.preventDefault();
    e.stopPropagation();
    const back = +b.dataset.move < 0, sib = back ? item.previousElementSibling : item.nextElementSibling;
    if (!sib?.matches("[data-sort]")) return;
    back ? sib.before(item) : sib.after(item);
    item.classList.add("moved");
    setTimeout(() => item.classList.remove("moved"), 500);
    b.focus();
    onEnd(ids());
  });
  list.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const item = e.target.closest("[data-sort]");
    if (!item || item.parentElement !== list) return;
    const onGrip = !!e.target.closest("[data-grip]");
    const control = e.target.closest("button, a, input, select, textarea, label, .drop");
    if (!onGrip && (e.pointerType !== "mouse" || (control && control !== item))) return;
    const start = { x: e.clientX, y: e.clientY }, before = ids().join();
    let dragging = false;
    const move = (ev) => {
      if (!dragging) {
        if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) return;
        dragging = true;
        item.classList.add("dragging");
        list.classList.add("sorting");
      }
      ev.preventDefault();
      const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-sort]");
      if (!over || over === item || over.parentElement !== list) return;
      const kids = [...list.children];
      kids.indexOf(over) > kids.indexOf(item) ? over.after(item) : over.before(item);
    };
    const stop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      item.classList.remove("dragging");
      list.classList.remove("sorting");
      if (dragging) {
        // evita que el clic de soltar abra el elemento
        const eat = (c) => (c.stopPropagation(), c.preventDefault());
        item.addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => item.removeEventListener("click", eat, { capture: true }), 0);
        if (ids().join() !== before) onEnd(ids());
      }
    };
    if (onGrip) e.preventDefault();
    addEventListener("pointermove", move, { passive: false });
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
  });
}
const fileForm = (file, extra = {}) => {
  const fd = new FormData();
  fd.append("image", file);
  Object.entries(extra).forEach(([k, v]) => fd.append(k, v));
  return fd;
};

// ---------- Sesión y menú ----------
// Revisa la sesión UNA sola vez y dibuja el menú lateral. Las páginas la llaman
// con await requireUser() y reciben el mismo usuario sin volver a pedirlo.
let userPromise = null;
function requireUser() {
  return (userPromise ??= (async () => {
    const { user, csrfToken } = await AdminApi.get("auth/me");
    AdminApi.setCsrf(csrfToken);
    user.can = (p) => !p || user.permissions.includes(p);
    $("#side").innerHTML =
      `<div class="logo"><img class="site-logo" src="${esc(img(Brand.logo()))}" alt=""><div>EL BARBER<small>PANEL</small></div></div>` +
      NAV.filter((n) => !n.hidden && user.can(n.perm))
        .map((n) => `<a href="${link(n.route)}" data-route="${n.route}">${icon(n.icon)}<span>${n.label}</span></a>`)
        .join("") +
      `<div class="sep"></div><a href="../" target="_blank">${icon("ext")}<span>Ver tienda</span></a>` +
      `<div class="who"><a class="me" href="${link("cuenta")}" data-route="cuenta" title="Mi cuenta: usuario y contraseña"><div class="av">${esc(user.name.charAt(0))}</div><div><b>${esc(user.name)}</b><span>Mi cuenta ›</span></div></a>
        <button id="logout" title="Cerrar sesión">${icon("logout")}</button></div>`;
    $("#logout").onclick = async () => {
      await AdminApi.post("auth/logout").catch(() => {});
      location.href = "login.html";
    };
    return user;
  })());
}

// ---------- Combo: lista desplegable con buscador y opción de crear ----------
// combo(el, { name, value, groups: [{ label, items: [nombres] }], placeholder, createLabel })
// Devuelve una función que lee el valor elegido.
function combo(el, { name, value = "", groups, placeholder = "", createLabel = "Crear" }) {
  el.classList.add("combo");
  el.innerHTML = `<input name="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off">${icon("chev", "caret")}<div class="menu" role="listbox"></div>`;
  const input = $("input", el), menu = $(".menu", el);
  let hi = -1;
  // Al abrir se ven TODAS las opciones; solo se filtra mientras se escribe
  const paint = (filter) => {
    const term = filter ? input.value.trim().toLowerCase() : "";
    const all = new Set(groups.flatMap((g) => g.items.map((x) => x.toLowerCase())));
    let html = groups
      .map((g) => {
        const items = g.items.filter((x) => !term || x.toLowerCase().includes(term));
        return items.length ? `<div class="grp">${esc(g.label)}</div>` + items.map((x) => `<button type="button" data-v="${esc(x)}"${x === input.value ? ' class="sel"' : ""}>${esc(x)}</button>`).join("") : "";
      })
      .join("");
    if (filter && term && !all.has(term)) html = `<button type="button" class="new" data-v="${esc(input.value.trim())}">${icon("plus")} ${esc(createLabel)} “${esc(input.value.trim())}”</button>` + html;
    menu.innerHTML = html || `<div class="none">Escribe para buscar o crear uno nuevo.</div>`;
    hi = -1;
  };
  const open = (filter = false) => (paint(filter), el.classList.add("open"));
  const close = () => el.classList.remove("open");
  input.onfocus = () => open();
  input.onclick = () => el.classList.contains("open") || open();
  input.oninput = () => open(true);
  input.onkeydown = (e) => {
    const opts = $$("button", menu);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      hi = Math.max(0, Math.min(opts.length - 1, hi + (e.key === "ArrowDown" ? 1 : -1)));
      opts.forEach((o, i) => o.classList.toggle("hi", i === hi));
      opts[hi]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && el.classList.contains("open")) {
      e.preventDefault();
      if (opts[hi]) opts[hi].click();
      else close();
    } else if (e.key === "Escape" && el.classList.contains("open")) {
      e.stopPropagation();
      e.preventDefault();
      close();
    }
  };
  menu.onmousedown = (e) => e.preventDefault(); // que no se pierda el foco al elegir
  menu.onclick = (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    input.value = b.dataset.v;
    close();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  input.onblur = () => setTimeout(close, 120);
  return () => input.value.trim();
}

// Esqueleto que se ve mientras llega la información
const skeleton = (kind) =>
  `<div class="skel-page"><div><div class="skel sk-h"></div><div class="skel sk-s" style="margin-top:10px"></div></div>` +
  (kind === "cards"
    ? `<div class="sk-cards">${'<div class="skel sk-card"></div>'.repeat(8)}</div>`
    : `<div class="card">${'<div class="sk-row"><i class="skel"></i><i class="skel"></i><i class="skel"></i></div>'.repeat(8)}</div>`) +
  `</div>`;
