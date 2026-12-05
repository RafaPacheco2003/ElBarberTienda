// Panel · Categorías (secciones del menú de la tienda)
(async () => {
  let all = [], brands = [];
  brands = await AdminApi.get("admin/brands").catch(() => []);
  const name = (id) => all.find((c) => c.id === id)?.name || "";

  await crudPage({
    title: "Categorías",
    singular: "Categoría",
    path: "categories",
    load: async () => (all = await AdminApi.get("admin/categories")),
    perms: { create: "categories.manage", update: "categories.manage", delete: "categories.manage" },
    search: (c) => c.name,
    columns: [
      { label: "Orden", html: (c) => c.sortOrder },
      { label: "Nombre", html: (c) => `<b>${esc(c.name)}</b>${c.parentId ? `<br><span class="mu">dentro de ${esc(name(c.parentId))}</span>` : ""}` },
      { label: "Línea de marca", cls: "hide-sm", html: (c) => esc(brands.find((b) => b.id === c.brandId)?.name || "—") },
      { label: "Productos", html: (c) => c.productCount },
      { label: "Estado", html: (c) => yesNo(c.isActive) },
    ],
    defaults: { isActive: true },
    fields: [
      { name: "name", label: "Nombre", required: true },
      { name: "sortOrder", label: "Orden en el menú", type: "number" },
      { name: "parentId", label: "Dentro de", type: "select", options: () => [{ value: "", label: "— Categoría principal —" }, ...all.filter((c) => !c.parentId).map((c) => ({ value: c.id, label: c.name }))] },
      { name: "brandId", label: "Es la línea de la marca", type: "select", options: () => [{ value: "", label: "— Ninguna —" }, ...brands.map((b) => ({ value: b.id, label: b.name }))], hint: "Las líneas de marca salen con sangría en el menú" },
      { name: "isActive", label: "Visible en la tienda", type: "checkbox" },
    ],
    toPayload: (v) => ({ ...v, parentId: numOrNull(v.parentId), brandId: numOrNull(v.brandId), sortOrder: numOrNull(v.sortOrder) }),
  });
})().catch((e) => toast(e.message, true));
