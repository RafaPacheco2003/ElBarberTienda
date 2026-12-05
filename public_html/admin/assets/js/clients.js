// Panel · Fotos de "Nuestros clientes"
crudPage({
  title: "Fotos de clientes",
  singular: "Foto",
  path: "clients",
  load: () => AdminApi.get("admin/clients"),
  perms: { create: "clients.manage", update: "clients.manage", delete: "clients.manage" },
  search: (c) => c.caption || "",
  multipartCreate: true,
  columns: [
    { label: "", html: (c) => thumb(c.imageUrl) },
    { label: "Texto", html: (c) => esc(c.caption || "") },
    { label: "Orden", html: (c) => c.sortOrder },
    { label: "Estado", html: (c) => yesNo(c.isActive) },
  ],
  defaults: { isActive: true },
  fields: [
    { name: "image", label: "Foto", type: "file", required: true, full: true },
    { name: "caption", label: "Texto al pie", full: true },
    { name: "sortOrder", label: "Orden", type: "number" },
    { name: "isActive", label: "Visible", type: "checkbox" },
  ],
  toPayload: (v) => ({ ...v, sortOrder: numOrNull(v.sortOrder) }),
}).catch((e) => toast(e.message, true));
