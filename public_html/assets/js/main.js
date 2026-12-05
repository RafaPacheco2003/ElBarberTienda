// ============================================================
// MAIN.JS — Arranque de la página: pide los datos a la API, dibuja
// todo y conecta clics, navegación, animaciones y avisos de WhatsApp.
// ============================================================
// ---------- Clics ----------
// Un solo manejador para toda la página: según el atributo data-* del elemento
// (data-c categoría, data-v ver producto, data-id agregar, data-p / data-m más / menos)
function bindClicks() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-c],[data-v],[data-id],[data-p],[data-m],[data-x],[data-g],button,aside,dialog") || e.target,
      d = t.dataset || {};
    if (d.c) {
      cat = d.c;
      ft = "";
      fb = "";
      shown = 12;
      menu();
      grid();
      navOn();
      if (location.hash !== "#tienda") location.hash = "tienda";
      else scrollTo({ top: 0, behavior: "smooth" });
    }
    if (e.target.dataset && e.target.dataset.th !== undefined) galGo(+e.target.dataset.th);
    if (d.g) galGo(gal.k + +d.g);
    if (d.v) view(d.v);
    if (d.ft !== undefined) {
      ft = d.ft;
      shown = 12;
      grid();
    }
    if (d.fb !== undefined) {
      fb = d.fb;
      shown = 12;
      grid();
    }
    if (d.x !== undefined || e.target === $("#dlg")) $("#dlg").close();
    if (t.classList && t.classList.contains("add")) {
      add(d.id);
      if ($("#dlg").open) $("#dlg").close();
      else {
        t.textContent = "¡Agregado!";
        t.classList.add("ok");
        setTimeout(() => {
          t.textContent = ADD;
          t.classList.remove("ok");
        }, 1000);
      }
    }
    if (d.p) add(d.p);
    if (d.m) removeOne(d.m);
  });
}
// ---------- Botones y campos ----------
// Carrito, filtros, búsqueda, ordenar, 'Ver más' y subir
function bindControls() {
  $("#open").onclick = () => setCart(true);
  $("#close").onclick = $("#scrim").onclick = () => setCart(false);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setCart(false);
    if ($("#dlg").open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) galGo(gal.k + (e.key === "ArrowRight" ? 1 : -1));
  });
  // Deslizar la foto de la ficha con el dedo
  let gx = null;
  $("#dlg").addEventListener("touchstart", (e) => {
    gx = e.target.closest(".gm") ? e.touches[0].clientX : null;
  }, { passive: true });
  $("#dlg").addEventListener("touchend", (e) => {
    if (gx == null) return;
    const dx = e.changedTouches[0].clientX - gx;
    if (Math.abs(dx) > 40) galGo(gal.k + (dx < 0 ? 1 : -1));
    gx = null;
  });
  $("#nombre").oninput = cartUI;
  const refilter = () => {
    shown = 12;
    grid();
  };
  $("#sft").onchange = (e) => {
    ft = e.target.value;
    refilter();
  };
  $("#sfb").onchange = (e) => {
    fb = e.target.value;
    refilter();
  };
  $("#q").oninput = (e) => {
    term = e.target.value.trim().toLowerCase();
    refilter();
    if (term && location.hash !== "#tienda") location.hash = "tienda";
  };
  $("#s").onchange = (e) => {
    sort = e.target.value;
    refilter();
  };
  $("#more").onclick = more; // respaldo por si alguien toca el aviso
  addEventListener("scroll", autoMore, { passive: true });
  addEventListener("resize", autoMore);
  $("#more").classList.add("auto");
  $("#more").textContent = "Cargando más productos…";
  $("#up").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
}
// ---------- Animaciones al hacer scroll ----------
// Contador animado de las cifras
const count = (el) => {
  const T = +el.dataset.t,
    s = performance.now();
  (function f(n) {
    const k = Math.min(1, (n - s) / 1200);
    el.textContent = Math.round(T * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(f);
  })(s);
};
// Cuando un elemento .rv entra en pantalla se le agrega .in (aparece con animación)
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        e.target.querySelectorAll(".cu").forEach(count);
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.1 },
);
// Pide observar los elementos nuevos
const rv = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
function setupAnimations() {
  // Valores de las cifras: productos, categorías y marcas
  const KV = { p: P.length, c: cats().length, b: allBrandNames().size };
  document.querySelectorAll(".cu").forEach((e) => (e.dataset.t = KV[e.dataset.k]));
  // Bloques que deben aparecer con animación
  document.querySelectorAll(".trust,.sh,.catl,.refs figure,.evg,.top,#cats").forEach((el, k) => {
    el.classList.add("rv");
    if (el.tagName === "FIGURE") el.style.setProperty("--d", (k % 2) * 0.12 + "s");
  });
  document.querySelectorAll(".fg>div,.fbot").forEach((el, k) => {
    el.classList.add("rv");
    el.style.setProperty("--d", k * 0.1 + "s");
  });
  // Efectos al hacer scroll: sombra del encabezado y botón de subir
  addEventListener(
    "scroll",
    () => {
      $("header").classList.toggle("sc", scrollY > 10);
      $("#up").classList.toggle("on", scrollY > 600);
    },
    { passive: true },
  );
}
// ---------- Navegación ----------
// Inicio y Tienda se alternan con el hash de la dirección (#tienda)
function route() {
  const h = location.hash.slice(1) || "inicio",
    st = h === "tienda";
  $("#home").hidden = st;
  $("#store").hidden = !st;
  navOn();
  heroSync();
  if (st) scrollTo(0, 0);
  else {
    let el = null;
    try {
      if (location.hash) el = $("#" + h);
    } catch (x) {}
    setTimeout(() => (el ? el.scrollIntoView({ behavior: "smooth" }) : scrollTo(0, 0)), 30);
  }
  setTimeout(rv, 0);
}
// Marca en el menú la opción activa (en la tienda, según la sección elegida)
function navOn() {
  const h = location.hash.slice(1) || "inicio";
  document.querySelectorAll(".nv a").forEach((a) => {
    const c = a.dataset.c;
    a.classList.toggle("on", h === "tienda" ? c === cat : !c && a.getAttribute("href") === "#" + h);
  });
}
// ---------- Menú móvil (botón hamburguesa) ----------
// Abre/cierra el menú; se cierra al elegir una opción, al tocar fuera o con Esc.
function setupMobileMenu() {
  const hd = $("header"),
    bt = $("#mnu");
  const set = (on) => {
    hd.classList.toggle("mopen", on);
    bt.setAttribute("aria-expanded", on);
    bt.setAttribute("aria-label", on ? "Cerrar menú" : "Abrir menú");
  };
  bt.onclick = () => set(!hd.classList.contains("mopen"));
  $("#nv").addEventListener("click", (e) => e.target.closest("a") && set(false));
  document.addEventListener("click", (e) => !hd.contains(e.target) && set(false));
  addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  addEventListener("hashchange", () => set(false));
}
// ---------- Enlaces generales de WhatsApp ----------
function setupWhatsappLinks() {
  ["#fab", "#fwa", "#hwa"].forEach((s) => {
    const e = $(s);
    if (e) {
      e.href = wa(WA_MESSAGE);
      e.target = "_blank";
      e.rel = "noopener";
    }
  });
}
// ---------- Aviso de WhatsApp ("te llegó un mensaje") ----------
// Sale en la PRIMERA visita y después solo 1 de cada 5 visitas, para no estresar.
// Se cuenta una visita por sesión del navegador (recargar la página no suma).
function setupWhatsappNudge() {
  const CADA = 5, // cada cuántas visitas se repite el aviso
    fab = $("#fab");
  let n = 1;
  try {
    if (!sessionStorage.getItem("elbarber-ses")) {
      n = +(localStorage.getItem("elbarber-visitas") || 0) + 1;
      localStorage.setItem("elbarber-visitas", n);
      sessionStorage.setItem("elbarber-ses", n);
    } else n = 0; // misma sesión: no repetir
  } catch (x) {}
  if (!fab || !n || (n - 1) % CADA !== 0) return;
  fab.insertAdjacentHTML("beforeend", '<span class="wab">1</span>');
  const box = document.createElement("div");
  box.className = "wab-msg";
  box.setAttribute("role", "status");
  box.innerHTML =
    '<b>El Barber</b>¡Hola! 👋 ¿Te ayudamos a armar tu pedido? Escríbenos por WhatsApp.<button aria-label="Cerrar aviso">×</button>';
  document.body.append(box);
  const hide = () => {
    box.classList.remove("on");
    document.body.classList.remove("wab-open");
  };
  const done = () => {
    hide();
    fab.classList.remove("ping");
  };
  box.onclick = (e) => {
    if (e.target.closest("button")) return hide();
    fab.click();
  };
  fab.addEventListener("click", done);
  // Sonido de notificación (generado aquí, sin archivo): dos notas cortas y suaves.
  // Los navegadores no dejan sonar nada hasta que la persona toca la página; si aún
  // no lo ha hecho, suena en su primer toque/clic mientras el aviso sigue activo.
  const VOL = 0.18; // volumen del sonido (0 a 1)
  let ctx = null,
    sonado = false;
  const tono = (f, t0, dur) => {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(VOL, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  };
  const sonar = () => {
    if (sonado) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const go = () => {
        if (sonado || ctx.state !== "running") return;
        sonado = true;
        const t = ctx.currentTime + 0.02;
        tono(1175, t, 0.16); // re
        tono(1568, t + 0.12, 0.28); // sol
      };
      if (ctx.state === "running") go();
      else ctx.resume().then(go).catch(() => {});
    } catch (x) {}
  };
  const quitar = () => ["pointerdown", "keydown", "touchstart"].forEach((ev) => removeEventListener(ev, alTocar, true));
  const alTocar = () => {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== "running") ctx.resume().catch(() => {}); // desbloquea el audio
    } catch (x) {}
    if (box.classList.contains("on")) sonar(); // el aviso ya salió: suena ahora
    if (sonado || fab.classList.contains("ping")) quitar();
  };
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => addEventListener(ev, alTocar, { capture: true, passive: true }));
  setTimeout(() => {
    sonar();
    fab.classList.add("ping");
    box.classList.add("on");
    document.body.classList.add("wab-open");
    setTimeout(hide, 9000); // la burbuja se va sola; el "1" se queda hasta que lo toquen
  }, 4000);
}
// Los enlaces "Productos" (data-c="APP") abren la categoría de productos de aplicación aunque ya no tenga subcategorías
function fixAppLinks() {
  if (HAS_APP) return;
  document.querySelectorAll('[data-c="APP"]').forEach((a) => (APP_NAME ? (a.dataset.c = APP_NAME) : (a.style.display = "none")));
}
// ---------- Si la API no responde ----------
function showLoadError() {
  $("#g").innerHTML = $("#cbn").innerHTML =
    `<p class="empty">No pudimos cargar el catálogo. Revisa tu conexión y recarga la página, o escríbenos por WhatsApp.</p>`;
}
// ---------- Arranque: pide los datos y dibuja todo ----------
(async function start() {
  bindClicks();
  bindControls();
  setupMobileMenu();
  addEventListener("hashchange", route);
  try {
    await loadSiteData();
  } catch (e) {
    console.error(e);
    showLoadError();
    route();
    return;
  }
  renderAnnouncements();
  renderHero();
  renderClients();
  renderEvents();
  renderLocations();
  fixAppLinks();
  renderBrands();
  footerSections();
  setupAnimations();
  setupWhatsappLinks();
  setupWhatsappNudge();
  menu();
  home();
  grid();
  cartUI();
  route();
  rv();
})();
