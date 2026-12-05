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
// Título: cada salto de línea es un <br>; title_highlight va resaltado en <em>
const slideTitle = (s, k) => {
  const tag = k === 0 ? "h1" : "h2";
  const lines = s.title.split("\n").map(esc).join("<br>");
  return `<${tag}>${lines}${s.titleHighlight ? `<br><em>${esc(s.titleHighlight)}</em>` : ""}</${tag}>`;
};
// Botones: el principal (a la tienda, a una sección o al evento) y, si aplica, "Escríbenos" por WhatsApp
const slideButtons = (s) => {
  const dataC = s.ctaKey ? ` data-c="${esc(s.ctaKey)}"` : s.ctaUrl === "#tienda" ? ' data-c="Todos"' : "";
  const main = s.ctaLabel
    ? `<a class="btn${s.theme === "red" ? " wh" : ""}" href="${esc(s.ctaUrl || "#tienda")}"${dataC}>${esc(s.ctaLabel)}</a>`
    : "";
  return `<div class="hb">${main}${s.showWhatsappButton ? '<a class="btn ln" id="hwa">Escríbenos</a>' : ""}</div>`;
};
const slideText = (s, k) =>
  `<div class="stx">${s.eyebrow ? `<small>${esc(s.eyebrow)}</small>` : ""}${slideTitle(s, k)}${s.body ? `<p>${esc(s.body)}</p>` : ""}${slideButtons(s)}</div>`;
const slideBg = (url) => (url ? `<div class="sbg" style="background-image:url('${esc(url)}')"></div>` : "");
// Diseño elegido en el panel: posición del texto, tamaño del título, colores y fondo.
// Con los valores por defecto el banner se ve igual que el diseño original.
const slideDesign = (s) => {
  const cls = [
    s.layout === "text-right" ? "hx-right" : s.layout === "text-center" ? "hx-center" : "",
    s.titleSize === "md" ? "hx-md" : s.titleSize === "sm" ? "hx-sm" : "",
    s.backgroundColor ? "hx-bg" : "",
    s.accentColor ? "hx-accent" : "",
    s.textColor ? "hx-text" : "",
  ].filter(Boolean);
  const vars = [
    `--hx-bright:${(100 - (s.backgroundDim ?? 65)) / 100}`,
    `--hx-blur:${s.backgroundBlur === false ? 0 : 18}px`,
    s.backgroundColor && `--hx-bg:${s.backgroundColor}`,
    s.accentColor && `--hx-accent:${s.accentColor}`,
    s.textColor && `--hx-text:${s.textColor}`,
  ].filter(Boolean);
  return { cls: cls.map((c) => " " + c).join(""), style: ` style="${esc(vars.join(";"))}"` };
};
// HTML de un banner según su tipo
function slideHTML(s, k) {
  const on = (k === 0 ? " on" : "") + slideDesign(s).cls,
    st = slideDesign(s).style;
  if (s.type === "video")
    return `<div class="slide s-video${on}"${st}>${slideBg(s.backgroundUrl)}<div class="wrap sin">${slideText(s, k)}<div class="hv" id="vbox"></div></div></div>`;
  if (s.type === "event") {
    const ev = EVENTS.find((e) => e.id === s.eventId);
    if (!ev) return ""; // el evento ya pasó o está oculto
    const poster = s.backgroundUrl || ev.posterUrl;
    return `<div class="slide s-ev${on}"${st}>${slideBg(poster)}<div class="wrap sin">${slideText(s, k)}${ev.posterUrl ? `<div class="pst"><img src="${esc(ev.posterUrl)}" alt="${esc(`Cartel ${ev.title} ${ev.subtitle || ""}`.trim())}"></div>` : ""}</div></div>`;
  }
  return `<div class="slide s-prod${s.theme === "red" ? " s-red" : ""}${on}"${st}>${slideBg(s.backgroundUrl)}<div class="wrap sin">${slideText(s, k)}<div class="pk">${s.images.map((i) => `<img src="${esc(i.url)}" alt="${esc(i.alt || "")}">`).join("")}</div></div></div>`;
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
