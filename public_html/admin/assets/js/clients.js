// Panel · Fotos de "Nuestros clientes"
crudPage({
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
    { name: "image", label: "Foto", type: "file", required: true, full: true },
    { name: "caption", label: "Texto al pie", full: true },
    { name: "sortOrder", label: "Orden", type: "number" },
    { name: "isActive", label: "Visible", type: "switch" },
  ],
  toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
}).catch((e) => toast(e.message, true));
