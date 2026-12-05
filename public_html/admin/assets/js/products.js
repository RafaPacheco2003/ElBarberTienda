// Panel · Productos (fotos, marcas, tipo, precio, visibilidad)
(async () => {
  let categories = [], brands = [], types = [];
  const loadRefs = async () => {
    [categories, brands, types] = await Promise.all([AdminApi.get("admin/categories"), AdminApi.get("admin/brands"), AdminApi.get("product-types")]);
  };
  await loadRefs().catch(() => {});
  // Solo categorías sin subcategorías pueden tener productos
  const leafCategories = () => categories.filter((c) => !categories.some((h) => h.parentId === c.id));

  const renderImages = (product, el, refresh) => {
    const after = async (updated) => {
      await refresh();
      renderImages(updated, el, refresh);
    };
    imageManager(el, {
      title: "Fotos (la primera es la principal)",
      items: product.images,
      onUpload: async (file) => after(await AdminApi.post(`products/${product.id}/images`, fileForm(file))),
      onDelete: async (id) => after(await AdminApi.del(`products/${product.id}/images/${id}`)),
      onMain: async (id) =>
        after(await AdminApi.put(`products/${product.id}/images/order`, { imageIds: [id, ...product.images.map((i) => i.id).filter((x) => x !== id)] })),
    });
  };

  await crudPage({
    title: "Productos",
    singular: "Producto",
    path: "products",
    load: () => AdminApi.get("admin/products"),
    perms: { create: "products.create", update: "products.update", delete: "products.delete" },
    search: (p) => [p.name, p.category.name, p.type?.name, ...p.brands.map((b) => b.name)].join(" "),
    columns: [
      { label: "", html: (p) => thumb(p.images[0]?.url) },
      { label: "Producto", html: (p) => `<b>${esc(p.name)}</b>${p.isFeatured ? ' <span class="pill">Más vendido</span>' : ""}<br><span class="mu">${esc(p.brands.map((b) => b.name).join(" / "))}</span>` },
      { label: "Categoría", cls: "hide-sm", html: (p) => `${esc(p.category.name)}<br><span class="mu">${esc(p.type?.name || "")}</span>` },
      { label: "Precio", html: (p) => priceText(p.price) },
      { label: "Estado", cls: "hide-sm", html: (p) => yesNo(p.isActive) },
    ],
    defaults: { isActive: true, brandIds: [] },
    fields: [
      { name: "name", label: "Nombre", required: true, full: true },
      { name: "categoryId", label: "Categoría", type: "select", options: () => leafCategories().map((c) => ({ value: c.id, label: c.name })) },
      { name: "type", label: "Tipo", type: "datalist", options: () => types.map((t) => ({ label: t.name })), hint: "Escribe uno nuevo si no existe" },
      { name: "price", label: "Precio (vacío = Consultar precio)", type: "number" },
      { name: "compareAtPrice", label: "Precio anterior (tachado, opcional)", type: "number" },
      { name: "brandIds", label: "Marcas", type: "multi", full: true, options: () => brands.map((b) => ({ value: b.id, label: b.name })) },
      { name: "description", label: "Descripción", type: "textarea", full: true, hint: "Renglones que empiezan con * o número se muestran como lista" },
      { name: "isFeatured", label: "Etiqueta “Más vendido”", type: "checkbox" },
      { name: "isActive", label: "Visible en la tienda", type: "checkbox" },
    ],
    toForm: (p) => ({
      ...p,
      categoryId: p.category.id,
      type: p.type?.name || "",
      brandIds: p.brands.map((b) => b.id),
      price: p.price ?? "",
      compareAtPrice: p.compareAtPrice ?? "",
    }),
    toPayload: (v) => ({ ...v, categoryId: +v.categoryId, type: v.type.trim() || null, price: numOrNull(v.price), compareAtPrice: numOrNull(v.compareAtPrice) }),
    extra: (p, el, refresh) =>
      renderImages(p, el, async () => {
        await refresh();
        loadRefs();
      }),
  });
})().catch((e) => toast(e.message, true));
