// Panel · Inicio: resumen del catálogo
(async () => {
  const user = await requireUser();
  const products = user.can("products.view") ? await AdminApi.get("admin/products") : [];
  const [categories, brands] = await Promise.all([AdminApi.get("admin/categories"), AdminApi.get("admin/brands")]);
  const card = (n, label, href) => `<a class="card" href="${href}"><b>${n}</b>${label}</a>`;
  $("#main").innerHTML = `
    <div class="bar"><h1>Hola, ${esc(user.name)}</h1></div>
    <div class="stats">
      ${user.can("products.view") ? card(products.length, "productos", "products.html") : ""}
      ${user.can("products.view") ? card(products.filter((p) => !p.images.length).length, "productos sin foto", "products.html") : ""}
      ${user.can("products.view") ? card(products.filter((p) => p.price == null).length, "con “Consultar precio”", "products.html") : ""}
      ${user.can("products.view") ? card(products.filter((p) => !p.isActive).length, "productos ocultos", "products.html") : ""}
      ${card(categories.length, "categorías", "categories.html")}
      ${card(brands.length, "marcas", "brands.html")}
    </div>`;
})().catch((e) => toast(e.message, true));
