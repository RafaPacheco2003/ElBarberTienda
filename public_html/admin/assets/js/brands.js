// Panel · Marcas (logo y franja animada de la portada)
Pages.brands = async () => {
  const renderLogo = (brand, el, refresh) =>
    imageManager(el, {
      title: "Logo",
      hint: "Se muestra en la franja de marcas de la portada.",
      single: true,
      items: brand.logoUrl ? [{ id: brand.id, url: brand.logoUrl }] : [],
      onUpload: async (file) => {
        const updated = await AdminApi.post(`brands/${brand.id}/logo`, fileForm(file));
        await refresh();
        renderLogo(updated, el, refresh);
      },
    });

  await crudPage({
    title: "Marcas",
    subtitle: "Logos y marcas que aparecen en la portada y en los filtros de la tienda.",
    singular: "Marca",
    path: "brands",
    load: () => AdminApi.get("admin/brands"),
    perms: { create: "brands.manage", update: "brands.manage", delete: "brands.manage" },
    search: (b) => b.name,
    columns: [
      { label: "", html: (b) => thumb(b.logoUrl) },
      { label: "Marca", html: (b) => `<div class="name"><b>${esc(b.name)}</b><span>${b.productCount} productos</span>${b.logoMissing ? '<span class="pill red" style="margin-top:4px">Falta el logo · súbelo de nuevo</span>' : ""}</div>` },
      { label: "En portada", cls: "hide-sm", html: (b) => (b.showInMarquee ? `<span class="pill">Posición ${b.sortOrder + 1}</span>` : '<span class="mu">—</span>') },
      { label: "Estado", html: (b) => badge(b.isActive, "Activa", "Inactiva") },
    ],
    defaults: { isActive: true },
    fields: [
      { name: "name", label: "Nombre", required: true },
      { name: "sortOrder", label: "Posición en la portada", type: "number" },
      { name: "showInMarquee", label: "Mostrar en “Algunas de las marcas que manejamos”", type: "switch" },
      { name: "logoNeedsBg", label: "El logo es oscuro (ponerle fondo blanco)", type: "switch" },
      { name: "isActive", label: "Activa", type: "switch" },
    ],
    toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
    extra: renderLogo,
  });
};
