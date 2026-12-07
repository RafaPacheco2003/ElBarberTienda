// Panel · Fotos de "Nuestros clientes"
Pages.clients = async () => {
  // Al editar: la foto se cambia aquí (se sube de inmediato y reemplaza la anterior)
  const renderPhoto = (client, el, refresh) =>
    imageManager(el, {
      title: "Foto",
      hint: "Toca “Cambiar” o suelta una imagen para reemplazarla.",
      single: true,
      items: client.imageUrl ? [{ id: client.id, url: client.imageUrl }] : [],
      onUpload: async (file) => {
        const updated = await AdminApi.post(`clients/${client.id}/image`, fileForm(file));
        await refresh();
        renderPhoto(updated, el, refresh);
      },
    });

  await crudPage({
    title: "Clientes",
    subtitle: "Fotos de la sección “Nuestros clientes” de la portada.",
    singular: "Foto",
    path: "clients",
    load: () => AdminApi.get("admin/clients"),
    perms: { create: "clients.manage", update: "clients.manage", delete: "clients.manage" },
    search: (c) => c.caption || "",
    multipartCreate: true,
    columns: [
      { label: "", html: (c) => thumb(c.imageUrl) },
      { label: "Texto al pie", html: (c) => esc(c.caption || "") || '<span class="mu">Sin texto</span>' },
      { label: "Orden", cls: "hide-sm", html: (c) => c.sortOrder + 1 },
      { label: "Estado", html: (c) => badge(c.isActive) },
    ],
    defaults: { isActive: true },
    fields: [
      { name: "image", label: "Foto", type: "file", required: true, full: true, hint: "JPG, PNG o WEBP · máximo 5 MB" },
      { name: "caption", label: "Texto al pie", full: true },
      { name: "sortOrder", label: "Orden", type: "number" },
      { name: "isActive", label: "Visible", type: "switch" },
    ],
    toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
    extra: renderPhoto,
  });
};
