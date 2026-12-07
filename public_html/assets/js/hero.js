// ============================================================
// HERO.JS — Barra de anuncios y carrusel de la portada
// (banner de video, de productos y de evento). Datos: tablas
// announcements, hero_slides y hero_slide_images.
// ============================================================
// ---------- Barra de anuncios: cambia de texto cada 4 s ----------
function renderAnnouncements() {
  $("#ann").innerHTML = ANNOUNCEMENTS.map((t, k) => `<span${k ? "" : ' class="on"'}>${esc(t)}</span>`).join("");
  const A = [...document.querySelectorAll("#ann span")];
  let a = 0;
  if (A.length > 1)
    setInterval(() => {
      A[a].classList.remove("on");
      a = (a + 1) % A.length;
      A[a].classList.add("on");
    }, 4000);
}
// ---------- Banners del carrusel ----------
// Opciones del constructor (panel → Portada). Los valores por defecto = diseño original.
const HERO_DESIGN = {
  bgType: "theme", bgColor2: null, bgAngle: 110, overlay: "flat", pattern: "none",
  valign: "center", textWidth: "normal", order: ["eyebrow", "title", "body", "buttons"],
  titleFont: "condensed", titleCase: "upper", titleScale: 100, highlightStyle: "color", highlightInline: false,
  eyebrowStyle: "pill", textShadow: false,
  buttonStyle: "solid", buttonShape: "square", secondaryLabel: null, secondaryUrl: null,
  badgeText: null, badgeStyle: "circle",
  mediaStyle: "fan", mediaCards: "white", mediaSize: 100, animation: "up",
};
const designOf = (s) => ({ ...HERO_DESIGN, ...(s.design || {}) });
// Tipografías extra: se descargan solo si algún banner las usa
const HERO_FONTS = { anton: "Anton", bebas: "Bebas+Neue", oswald: "Oswald:wght@600;700", playfair: "Playfair+Display:wght@700;900" };
const loadedFonts = new Set();
function ensureFont(key) {
  if (!HERO_FONTS[key] || loadedFonts.has(key)) return;
  loadedFonts.add(key);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = `https://fonts.googleapis.com/css2?family=${HERO_FONTS[key]}&display=swap`;
  document.head.append(l);
}
// Solo secciones de la página (#tienda) o direcciones https://
const safeLink = (u) => (/^(#[\w-]*|https:\/\/[^\s"'<>\\]+)$/i.test(u || "") ? u : "#tienda");
const extLink = (u) => (/^https:/i.test(u) ? ' target="_blank" rel="noopener"' : "");

// Título: cada salto de línea es un <br>; title_highlight va resaltado en <em>
const slideTitle = (s, k) => {
  const d = designOf(s);
  const tag = k === 0 ? "h1" : "h2";
  const lines = s.title.split("\n").map(esc).join("<br>");
  return `<${tag}>${lines}${s.titleHighlight ? `${d.highlightInline ? " " : "<br>"}<em>${esc(s.titleHighlight)}</em>` : ""}</${tag}>`;
};
// Botones: el principal (a la tienda, a una sección o al evento), uno secundario opcional y "Escríbenos" por WhatsApp
const slideButtons = (s) => {
  const d = designOf(s);
  const dataC = s.ctaKey ? ` data-c="${esc(s.ctaKey)}"` : s.ctaUrl === "#tienda" ? ' data-c="Todos"' : "";
  const main = s.ctaLabel
    ? `<a class="btn hb-main${s.theme === "red" && d.buttonStyle === "solid" ? " wh" : ""}" href="${esc(safeLink(s.ctaUrl || "#tienda"))}"${dataC}${extLink(s.ctaUrl)}>${esc(s.ctaLabel)}</a>`
    : "";
  const second = d.secondaryLabel && d.secondaryUrl ? `<a class="btn ln" href="${esc(safeLink(d.secondaryUrl))}"${extLink(d.secondaryUrl)}>${esc(d.secondaryLabel)}</a>` : "";
  if (!main && !second && !s.showWhatsappButton) return "";
  return `<div class="hb">${main}${second}${s.showWhatsappButton ? '<a class="btn ln" id="hwa">Escríbenos</a>' : ""}</div>`;
};
const slideText = (s, k) => {
  const parts = {
    eyebrow: s.eyebrow ? `<small>${esc(s.eyebrow)}</small>` : "",
    title: slideTitle(s, k),
    body: s.body ? `<p>${esc(s.body)}</p>` : "",
    buttons: slideButtons(s),
  };
  return `<div class="stx">${designOf(s).order.map((e) => parts[e] || "").join("")}</div>`;
};
// Capas del fondo: imagen, sombreado y textura
const slideBg = (url, d = HERO_DESIGN) =>
  (url ? `<div class="sbg" style="background-image:url('${esc(url)}')"></div>` : "") +
  (url && d.overlay !== "flat" && d.overlay !== "none" ? '<div class="sov"></div>' : "") +
  (d.pattern !== "none" ? '<div class="spat"></div>' : "");
const slideBadge = (d) => (d.badgeText ? `<div class="sbadge">${esc(d.badgeText)}</div>` : "");
// Diseño elegido en el panel: clases y variables CSS del banner.
const slideDesign = (s) => {
  const d = designOf(s);
  ensureFont(d.titleFont);
  const cls = [
    s.layout === "text-right" ? "hx-right" : s.layout === "text-center" ? "hx-center" : "",
    s.titleSize === "md" ? "hx-md" : s.titleSize === "sm" ? "hx-sm" : "",
    s.backgroundColor ? "hx-bg" : "",
    s.accentColor ? "hx-accent" : "",
    s.textColor ? "hx-text" : "",
    d.bgType === "gradient" ? "hd-grad" : "",
    `hd-ov-${d.overlay}`,
    d.pattern !== "none" ? `hd-pat-${d.pattern}` : "",
    d.valign !== "center" ? `hd-va-${d.valign}` : "",
    d.textWidth !== "normal" ? `hd-w-${d.textWidth}` : "",
    d.titleFont !== "condensed" ? `hd-f-${d.titleFont}` : "",
    d.titleCase === "normal" ? "hd-case" : "",
    d.highlightStyle !== "color" ? `hd-hl-${d.highlightStyle}` : "",
    d.eyebrowStyle !== "pill" ? `hd-eb-${d.eyebrowStyle}` : "",
    d.textShadow ? "hd-shadow" : "",
    d.buttonStyle !== "solid" ? `hd-btn-${d.buttonStyle}` : "",
    d.buttonShape !== "square" ? `hd-shape-${d.buttonShape}` : "",
    d.badgeText ? `hd-badge-${d.badgeStyle}` : "",
    d.mediaStyle !== "fan" ? `hd-m-${d.mediaStyle}` : "",
    d.mediaCards !== "white" ? `hd-mc-${d.mediaCards}` : "",
    d.animation !== "up" ? `hd-an-${d.animation}` : "",
  ].filter(Boolean);
  const vars = [
    `--hx-bright:${d.overlay === "none" ? 1 : (100 - (s.backgroundDim ?? 65)) / 100}`,
    `--hx-blur:${s.backgroundBlur === false ? 0 : 18}px`,
    s.backgroundColor && `--hx-bg:${s.backgroundColor}`,
    s.accentColor && `--hx-accent:${s.accentColor}`,
    s.textColor && `--hx-text:${s.textColor}`,
    d.bgType === "gradient" && `--hd-bg2:${d.bgColor2 || s.accentColor || "var(--red)"}`,
    d.bgType === "gradient" && `--hd-angle:${d.bgAngle}deg`,
    d.overlay !== "flat" && d.overlay !== "none" && `--hd-dim:${(s.backgroundDim ?? 65) / 100}`,
    d.titleScale !== 100 && `--hd-ts:${d.titleScale / 100}`,
    d.mediaSize !== 100 && `--hd-ms:${d.mediaSize / 100}`,
  ].filter(Boolean);
  return { cls: cls.map((c) => " " + c).join(""), style: ` style="${esc(vars.join(";"))}"`, d };
};
// HTML de un banner según su tipo
function slideHTML(s, k) {
  const sd = slideDesign(s),
    on = (k === 0 ? " on" : "") + sd.cls,
    st = sd.style,
    d = sd.d;
  if (s.type === "video")
    return `<div class="slide s-video${on}"${st}>${slideBg(s.backgroundUrl, d)}<div class="wrap sin">${slideText(s, k)}<div class="hv" id="vbox"></div>${slideBadge(d)}</div></div>`;
  if (s.type === "event") {
    const ev = EVENTS.find((e) => e.id === s.eventId);
    if (!ev) return ""; // el evento ya pasó o está oculto
    const poster = s.backgroundUrl || ev.posterUrl;
    return `<div class="slide s-ev${on}"${st}>${slideBg(poster, d)}<div class="wrap sin">${slideText(s, k)}${ev.posterUrl ? `<div class="pst"><img src="${esc(ev.posterUrl)}" alt="${esc(`Cartel ${ev.title} ${ev.subtitle || ""}`.trim())}"></div>` : ""}${slideBadge(d)}</div></div>`;
  }
  return `<div class="slide s-prod${s.theme === "red" ? " s-red" : ""}${on}"${st}>${slideBg(s.backgroundUrl, d)}<div class="wrap sin">${slideText(s, k)}${s.images.length ? `<div class="pk">${s.images.map((i) => `<img src="${esc(i.url)}" alt="${esc(i.alt || "")}">`).join("")}</div>` : ""}${slideBadge(d)}</div></div>`;
}
function renderHero() {
  const video = HERO.find((s) => s.type === "video");
  $("#slides").innerHTML = HERO.map(slideHTML).join("");
  initHeroVideo(video);
  initCarousel();
}
// ---------- Video de la portada ----------
// Empieza SIN sonido; el visitante toca "Activar sonido" si lo quiere escuchar.
// Al repetirse vuelve a quedar en silencio.
let heroSync = () => {};
function initHeroVideo(slide) {
  const b = $("#vbox");
  if (!slide || !b) return;
  b.innerHTML = `<video src="${esc(slide.videoUrl)}" poster="${esc(slide.backgroundUrl || "")}" muted playsinline preload="auto"></video><button class="snd" id="snd">Activar sonido</button>`;
  const v = b.firstChild,
    sb = $("#snd");
  const lab = () => {
    sb.textContent = v.muted ? "Activar sonido" : "Silenciar";
  };
  v.muted = true;
  sb.onclick = () => {
    v.muted = !v.muted;
    lab();
    if (v.paused) v.play().catch(() => {});
  };
  v.onended = () => {
    v.muted = true;
    lab();
    v.currentTime = 0;
    v.play().catch(() => {});
  };
  let started = false;
  const start = () => v.play().then(lab).catch(() => {});
  // Solo se reproduce si está en pantalla Y su banner es el activo del carrusel
  let vis = false;
  heroSync = () => {
    const act = v.closest(".slide").classList.contains("on");
    if (vis && act && !$("#home").hidden) {
      if (!started) {
        started = true;
        start();
      } else v.play().catch(() => {});
    } else v.pause();
  };
  new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        vis = e.isIntersecting;
        heroSync();
      }),
    { threshold: 0.4 },
  ).observe(v);
}
// ---------- Carrusel ----------
// Cada banner dura 6 s; el del video espera a que el video termine.
function initCarousel() {
  const S = [...document.querySelectorAll("#slides .slide")],
    D = $("#dots"),
    vid = $("#vbox video");
  if (!S.length) return;
  let i = 0,
    tm = null;
  D.innerHTML = S.map((_, k) => `<button aria-label="Banner ${k + 1}"></button>`).join("");
  const B = [...D.children];
  const go = (n) => {
    i = (n + S.length) % S.length;
    S.forEach((s, k) => s.classList.toggle("on", k === i));
    B.forEach((b) => b.classList.remove("on"));
    void D.offsetWidth;
    const isVid = vid && S[i].contains(vid);
    const dur = isVid ? (vid.duration && isFinite(vid.duration) ? vid.duration : 15) + 1 : 6;
    D.style.setProperty("--dur", dur + "s");
    B[i].classList.add("on");
    heroSync();
    clearTimeout(tm);
    tm = setTimeout(() => go(i + 1), dur * 1000);
  };
  if (vid)
    vid.addEventListener("ended", () => {
      if (S[i].contains(vid)) go(i + 1);
    });
  $("#sprev").onclick = () => go(i - 1);
  $("#snext").onclick = () => go(i + 1);
  B.forEach((b, k) => (b.onclick = () => go(k)));
  // Deslizar con el dedo en el celular
  let x0 = null;
  $("#slides").addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  $("#slides").addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  go(0);
}
