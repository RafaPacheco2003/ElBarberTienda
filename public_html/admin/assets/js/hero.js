// Panel · Carrusel de la portada
(async () => {
  const [categories, events] = await Promise.all([AdminApi.get("admin/categories"), AdminApi.get("events")]);
  const TYPES = { video: "Video", products: "Productos", event: "Evento" };

  const renderMedia = (slide, el, refresh) => {
    el.innerHTML = '<div id="bg"></div><div id="imgs" style="margin-top:16px"></div>';
    const after = async (updated) => {
      await refresh();
      renderMedia(updated, el, refresh);
    };
    imageManager($("#bg", el), {
      title: "Imagen de fondo",
      items: slide.backgroundUrl ? [{ id: 0, url: slide.backgroundUrl }] : [],
      onUpload: async (file) => after(await AdminApi.post(`hero-slides/${slide.id}/background`, fileForm(file))),
    });
    if (slide.type === "products")
      imageManager($("#imgs", el), {
        title: "Imágenes de productos del banner",
        items: slide.images,
        onUpload: async (file) => after(await AdminApi.post(`hero-slides/${slide.id}/images`, fileForm(file, { alt: slide.title }))),
        onDelete: async (id) => after(await AdminApi.del(`hero-slides/${slide.id}/images/${id}`)),
      });
  };

  await crudPage({
    title: "Carrusel de portada",
    singular: "Banner",
    path: "hero-slides",
    load: () => AdminApi.get("admin/hero-slides"),
    perms: { create: "hero.manage", update: "hero.manage", delete: "hero.manage" },
    search: (s) => [s.title, s.titleHighlight, s.eyebrow].join(" "),
    columns: [
      { label: "Orden", html: (s) => s.sortOrder },
      { label: "", html: (s) => thumb(s.backgroundUrl || s.images[0]?.url) },
      { label: "Banner", html: (s) => `<b>${esc(s.title.replace(/\n/g, " "))} ${esc(s.titleHighlight || "")}</b><br><span class="mu">${TYPES[s.type]}</span>` },
      { label: "Estado", html: (s) => yesNo(s.isActive) },
    ],
    defaults: { type: "products", theme: "default", ctaUrl: "#tienda", isActive: true },
    fields: [
      { name: "type", label: "Tipo", type: "select", options: Object.entries(TYPES).map(([value, label]) => ({ value, label })) },
      { name: "sortOrder", label: "Orden", type: "number" },
      { name: "eyebrow", label: "Texto pequeño superior", full: true },
      { name: "title", label: "Título (cada renglón en una línea)", type: "textarea", required: true },
      { name: "titleHighlight", label: "Título resaltado en rojo" },
      { name: "body", label: "Texto", type: "textarea", full: true },
      { name: "ctaLabel", label: "Texto del botón" },
      { name: "ctaUrl", label: "El botón lleva a", type: "select", options: [{ value: "#tienda", label: "Tienda" }, { value: "#eventos", label: "Sección de eventos" }, { value: "", label: "— Sin botón —" }] },
      { name: "ctaCategoryId", label: "Categoría de la tienda", type: "select", options: [{ value: "", label: "Todos los productos" }, ...categories.map((c) => ({ value: c.id, label: c.name }))] },
      { name: "theme", label: "Estilo", type: "select", options: [{ value: "default", label: "Normal" }, { value: "red", label: "Rojo" }] },
      { name: "videoUrl", label: "Ruta del video (solo tipo Video)", hint: "Ej. uploads/hero/hero.mp4" },
      { name: "eventId", label: "Evento (solo tipo Evento)", type: "select", options: [{ value: "", label: "—" }, ...events.map((e) => ({ value: e.id, label: e.title }))] },
      { name: "showWhatsappButton", label: "Agregar botón “Escríbenos” (WhatsApp)", type: "checkbox" },
      { name: "isActive", label: "Visible", type: "checkbox" },
    ],
    toPayload: (v) => ({ ...v, ctaUrl: v.ctaUrl || null, ctaCategoryId: numOrNull(v.ctaCategoryId), eventId: numOrNull(v.eventId), sortOrder: numOrNull(v.sortOrder) }),
    extra: renderMedia,
  });
})().catch((e) => toast(e.message, true));
