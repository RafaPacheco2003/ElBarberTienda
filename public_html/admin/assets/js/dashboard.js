// ============================================================
// Panel · Inicio: resumen del catálogo con accesos directos a lo
// que falta completar (fotos, precios) y a lo editado recientemente.
// ============================================================
Pages.dashboard = async () => {
  const user = await requireUser();
  const canProducts = user.can("products.view");
  const [products, categories] = await Promise.all([canProducts ? AdminApi.get("admin/products") : [], AdminApi.get("admin/categories")]);

  const h = new Date().getHours();
  const hello = h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
  const visible = products.filter((p) => p.isActive);
  const noPhoto = products.filter((p) => !p.images.length);
  const noPrice = products.filter((p) => p.price == null);
  const hidden = products.filter((p) => !p.isActive);
  const featured = products.filter((p) => p.isFeatured);
  const complete = products.length ? Math.round(((products.length - noPhoto.length) / products.length) * 100) : 0;
  const roots = categories.filter((c) => c.parentId === null).sort((a, b) => b.totalProducts - a.totalProducts);
  const max = Math.max(1, ...roots.map((c) => c.totalProducts));
  const recent = [...products].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);

  const kpi = (n, label, ico, href, tone = "") => `<a class="card kpi ${tone}" href="${href}"><div class="ico">${icon(ico)}</div><b>${n}</b><span>${label}</span></a>`;
  const item = (p, extra) => `<a href="${link("productos", { edit: p.id })}">${thumb(p.images[0]?.url)}<div class="name"><b>${esc(p.name)}</b><span>${extra}</span></div>${icon("edit")}</a>`;

  $("#main").innerHTML = `
    <div class="ph"><div class="tt"><h1>${hello}, ${esc(user.name.split(" ")[0])}</h1><p>Esto es lo que pasa hoy en tu tienda.</p></div>
      <div class="quick">
        ${user.can("products.create") ? `<a class="btn red" href="${link("productos", { new: 1 })}">${icon("plus")} Agregar producto</a>` : ""}
        ${user.can("hero.manage") ? `<a class="btn ln" href="${link("portada")}">${icon("layout")} Editar portada</a>` : ""}
        <a class="btn ln" href="../" target="_blank">${icon("ext")} Ver tienda</a>
      </div></div>
    ${canProducts ? `<div class="kpis">
      ${kpi(visible.length, "productos visibles", "box", link("productos", { status: "active" }), "ok")}
      ${kpi(noPhoto.length, "sin foto", "camera", link("productos", { photo: "none" }), noPhoto.length ? "warn" : "")}
      ${kpi(noPrice.length, "con “Consultar precio”", "dollar", link("productos", { price: "none" }), noPrice.length ? "warn" : "")}
      ${kpi(hidden.length, "ocultos", "eyeOff", link("productos", { status: "hidden" }))}
      ${kpi(featured.length, "con “Más vendido”", "star", link("productos", { featured: 1 }), "red")}
    </div>` : ""}
    <div class="grid2">
      <div class="card"><div class="ch"><h2>Productos por categoría</h2><a class="btn ghost sm" href="${link("categorias")}">Ver categorías</a></div>
        <div class="bars">${roots
          .map((c) => `<a href="${link("categorias", { id: c.id })}"><span>${esc(c.name)}</span><span class="bar"><i style="width:${(c.totalProducts / max) * 100}%"></i></span><small>${c.totalProducts}</small></a>`)
          .join("")}</div></div>
      ${canProducts ? `<div class="stack" style="gap:18px">
        <div class="card"><div class="ch"><h2>Por completar</h2><a class="btn ghost sm" href="${link("productos", { photo: "none" })}">Ver todos</a></div>
          <div style="padding:12px 20px 0"><div class="mu">${complete}% del catálogo tiene foto</div><div class="progress"><i style="width:${complete}%"></i></div></div>
          <div class="list">${noPhoto.slice(0, 5).map((p) => item(p, "Agregar foto")).join("") || '<p class="empty">Todo tiene foto 🎉</p>'}</div></div>
        <div class="card"><div class="ch"><h2>Editados recientemente</h2></div>
          <div class="list">${recent.map((p) => item(p, timeAgo(p.updatedAt))).join("")}</div></div>
      </div>` : ""}
    </div>`;
};
