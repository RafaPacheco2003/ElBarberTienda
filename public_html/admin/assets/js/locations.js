// ============================================================
// Panel · Ubicaciones: direcciones con su mapa de Google Maps.
// Se pega el código "Insertar un mapa" de Google Maps y se ve la vista previa.
// ============================================================
Pages.locations = () => {
  // Saca el enlace del mapa del código pegado (o lo usa tal cual si ya es un enlace)
  const mapUrl = (text) => {
    const m = String(text || "").match(/src\s*=\s*["']([^"']+)["']/i);
    const url = (m ? m[1] : String(text || "")).trim().replace(/&amp;/g, "&");
    return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(url) ? url : null;
  };
  const preview = (el, row) => {
    el.innerHTML = `<h3>${icon("pin")} Vista previa</h3><div class="map-pv" id="mappv"></div>
      <p class="hint">Cómo obtener el código: abre tu negocio en Google Maps → <b>Compartir</b> → <b>Insertar un mapa</b> → <b>Copiar HTML</b> y pégalo arriba.</p>`;
    const box = $("#mappv", el);
    const paint = () => {
      const url = mapUrl($("#dlg [name=map]").value);
      box.innerHTML = url ? `<iframe src="${esc(url)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : `<div class="empty">Pega el código del mapa para verlo aquí.</div>`;
    };
    $("#dlg [name=map]").addEventListener("input", paint);
    paint();
  };
  return crudPage({
    title: "Ubicaciones",
    subtitle: "Direcciones y mapas que se muestran en la sección “Visítanos” de la tienda.",
    singular: "Ubicación",
    path: "locations",
    load: () => AdminApi.get("admin/locations"),
    perms: { create: "locations.manage", update: "locations.manage", delete: "locations.manage" },
    search: (l) => `${l.name} ${l.address || ""}`,
    columns: [
      { label: "", html: () => `<span class="th" style="display:grid;place-items:center;color:var(--red)">${icon("pin")}</span>` },
      { label: "Ubicación", html: (l) => `<div class="name"><b>${esc(l.name)}</b><span>${esc(l.address || "Sin dirección")}</span></div>` },
      { label: "Orden", cls: "hide-sm", html: (l) => l.sortOrder + 1 },
      { label: "Estado", html: (l) => badge(l.isActive) },
    ],
    defaults: { isActive: true, map: "" },
    fields: [
      { name: "name", label: "Nombre", required: true, hint: "Ej. Sucursal Centro" },
      { name: "sortOrder", label: "Orden", type: "number" },
      { name: "address", label: "Dirección", full: true, hint: "Se usa también para el botón “Cómo llegar”." },
      { name: "map", label: "Código del mapa de Google Maps", type: "textarea", full: true, required: true },
      { name: "isActive", label: "Visible en la tienda", type: "switch" },
    ],
    toForm: (l) => ({ ...l, map: l.mapEmbedUrl }),
    toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
    extra: (row, el) => preview(el, row),
    extraOnCreate: true,
  });
};
