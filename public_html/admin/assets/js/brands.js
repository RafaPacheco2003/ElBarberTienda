// Panel · Marcas (logo y franja animada de la portada)
(async () => {
  const renderLogo = (brand, el, refresh) =>
    imageManager(el, {
      title: "Logo",
      items: brand.logoUrl ? [{ id: brand.id, url: brand.logoUrl }] : [],
      onUpload: async (file) => {
        const updated = await AdminApi.post(`brands/${brand.id}/logo`, fileForm(file));
        await refresh();
        renderLogo(updated, el, refresh);
      },
    });

  await crudPage({
    title: "Marcas",
    singular: "Marca",
    path: "brands",
    load: () => AdminApi.get("admin/brands"),
    perms: { create: "brands.manage", update: "brands.manage", delete: "brands.manage" },
    search: (b) => b.name,
    columns: [
      { label: "", html: (b) => thumb(b.logoUrl) },
      { label: "Marca", html: (b) => `<b>${esc(b.name)}</b>` },
      { label: "Productos", html: (b) => b.productCount },
      { label: "En la franja", cls: "hide-sm", html: (b) => (b.showInMarquee ? `Sí (#${b.sortOrder})` : '<span class="mu">No</span>') },
      { label: "Estado", html: (b) => yesNo(b.isActive) },
    ],
    defaults: { isActive: true },
    fields: [
      { name: "name", label: "Nombre", required: true },
      { name: "sortOrder", label: "Orden en la franja", type: "number" },
      { name: "showInMarquee", label: "Mostrar en la franja de marcas de la portada", type: "checkbox", full: true },
      { name: "logoNeedsBg", label: "El logo es oscuro (fondo blanco)", type: "checkbox" },
      { name: "isActive", label: "Activa", type: "checkbox" },
    ],
    toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
    extra: renderLogo,
  });
})().catch((e) => toast(e.message, true));
