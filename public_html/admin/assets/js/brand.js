// ============================================================
// BRAND.JS — Logo y colores de la tienda aplicados también al panel.
// Usa el mismo tema activo que la tienda (panel → Configuración → Colores).
//   · Siempre: color principal, principal oscuro y fondos oscuros (menú lateral).
//   · Solo si el tema es CLARO: texto, texto secundario, bordes y fondo,
//     para que el panel siempre se pueda leer.
// Se guarda en el navegador para pintarlo al instante en la próxima visita.
// ============================================================
const Brand = (() => {
  const KEY = "elbarber-admin-brand";
  const DEFAULT_LOGO = "assets/images/logo/logo.png";
  const root = document.documentElement;
  const NAMES = ["--red", "--red-d", "--red-soft", "--red-line", "--on-red", "--side", "--side-2", "--side-3", "--ink", "--mu", "--line", "--bg"];

  const rgb = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (c) => "#" + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
  // Mezcla a con b: t = 0 → a, t = 1 → b
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return x && y ? toHex(x.map((v, i) => v + (y[i] - v) * t)) : a;
  };
  // Luminancia relativa (WCAG): 0 negro, 1 blanco
  const lum = (hex) => {
    const c = rgb(hex);
    if (!c) return 1;
    const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  // Texto que se lee sobre un color: blanco o casi negro
  const onColor = (hex) => (lum(hex) > 0.45 ? "#111111" : "#ffffff");

  /** Variables CSS del panel a partir de las de la tienda ({ "--red": "#…", "--dark": "#…", … }). */
  function adminVars(t) {
    if (!t || !t["--red"]) return null;
    const side = t["--dark"] || "#0f0f10";
    const v = {
      "--red": t["--red"],
      "--red-d": t["--red-d"] || mix(t["--red"], "#000000", 0.2),
      "--red-soft": mix(t["--red"], "#ffffff", 0.9),
      "--red-line": mix(t["--red"], "#ffffff", 0.75),
      "--on-red": onColor(t["--red"]),
      "--side": side,
      // Menú lateral: si el fondo oscuro es claro, los resaltados se oscurecen en lugar de aclararse
      "--side-2": mix(side, lum(side) > 0.4 ? "#000000" : "#ffffff", 0.08),
      "--side-3": mix(side, lum(side) > 0.4 ? "#000000" : "#ffffff", 0.12),
    };
    if (lum(t["--bg"]) > 0.6 && lum(t["--ink"]) < 0.2) {
      Object.assign(v, { "--ink": t["--ink"], "--mu": t["--mute"], "--line": t["--line"], "--bg": t["--soft"] });
    }
    return v;
  }

  function paintLogo(url) {
    const src = "../" + (url || DEFAULT_LOGO);
    document.querySelectorAll("img.site-logo").forEach((i) => i.getAttribute("src") !== src && (i.src = src));
  }

  /** Aplica { logoUrl, theme, adminUseTheme } (lo que devuelve GET /api/settings). */
  function apply(s) {
    NAMES.forEach((n) => root.style.removeProperty(n));
    const vars = s.adminUseTheme === false ? null : adminVars(s.theme);
    if (vars) Object.entries(vars).forEach(([k, v]) => v && root.style.setProperty(k, v));
    // El menú lateral con fondo claro necesita texto oscuro
    root.classList.toggle("side-light", !!vars && lum(vars["--side"]) > 0.4);
    paintLogo(s.logoUrl);
    current = s;
    try {
      localStorage.setItem(KEY, JSON.stringify({ logoUrl: s.logoUrl, theme: s.theme, adminUseTheme: s.adminUseTheme }));
    } catch (e) {}
  }

  let current = { logoUrl: DEFAULT_LOGO };
  // 1) Lo guardado de la visita anterior (al instante)
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) apply(saved);
  } catch (e) {}

  // 2) Lo actual del servidor (ajustes públicos de la tienda)
  const refresh = () =>
    fetch("../api/settings", { headers: { Accept: "application/json" }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => s && apply(s))
      .catch(() => {});

  // Las imágenes del logo que se dibujan después (menú, barra superior) toman el logo actual
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => ((queued = false), paintLogo(current.logoUrl)));
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();

  return { refresh, apply, adminVars, logo: () => current.logoUrl || DEFAULT_LOGO, lum, onColor, mix };
})();
