// ============================================================
// Panel · Categorías: tarjetas con imagen, detalle con los productos
// de cada categoría y editor (imagen propia o foto del primer producto).
// ============================================================
Pages.categories = async () => {
  const user = await requireUser();
  const canEdit = user.can("categories.manage");
  let categories = [], products = [];

  const load = async () => {
    [categories, products] = await Promise.all([
      AdminApi.get("admin/categories"),
      user.can("products.view") ? AdminApi.get("admin/products") : Promise.resolve([]),
    ]);
  };
  const byId = (id) => categories.find((c) => c.id == id);
  const children = (id) => categories.filter((c) => c.parentId === id);
  const roots = () => categories.filter((c) => c.parentId === null);
  const productsOf = (c) => {
    const ids = [c.id, ...children(c.id).map((h) => h.id)];
    return products.filter((p) => ids.includes(p.category.id));
  };
  const imgStyle = (c) => (c.displayImageUrl ? ` style="background-image:url('${esc(img(c.displayImageUrl))}')"` : "");
  const imgSource = (c) => (c.imageUrl ? "Imagen propia" : c.displayImageUrl ? "Foto del primer producto" : "Sin imagen");

  // ---------- Vista: todas las categorías ----------
  const card = (c) => `<a class="card ccard${c.isActive ? "" : " off"}" href="${link("categorias", { id: c.id })}" data-open="${c.id}">
      <div class="img${c.displayImageUrl ? "" : " none"}"${imgStyle(c)}>${c.displayImageUrl ? "" : icon("image")}${c.isActive ? "" : '<span class="pill off">Oculta</span>'}</div>
      <div class="bd"><div class="name"><b>${esc(c.name)}</b><span>${c.totalProducts} productos${children(c.id).length ? ` · ${children(c.id).length} subcategorías` : ""}</span></div>${icon("back", "flip")}</div>
    </a>`;

  function renderList() {
    setParams({});
    const groups = roots().filter((r) => children(r.id).length);
    $("#main").innerHTML = `
      <div class="sticky"><div class="ph"><div class="tt"><h1>Categorías</h1><p>${categories.length} categorías · toca una para ver sus productos.</p></div>
        ${canEdit ? `<button class="btn red" id="new">${icon("plus")} Agregar categoría</button>` : ""}</div></div>
      <div class="cgrid">${roots().map(card).join("")}</div>
      ${groups
        .map(
          (g) => `<div class="group"><div class="gh"><h2>Dentro de ${esc(g.name)}</h2><span class="mu">${children(g.id).length} subcategorías</span></div>
          <div class="cgrid">${children(g.id).map(card).join("")}</div></div>`,
        )
        .join("")}
      <dialog class="drawer" id="dlg"></dialog>`;
    $$(".ccard svg.flip").forEach((s) => (s.style.transform = "scaleX(-1)"));
    if ($("#new")) $("#new").onclick = () => openEditor(null);
    $("#main").onclick = (e) => {
      const a = e.target.closest("[data-open]");
      if (a) {
        e.preventDefault();
        renderDetail(byId(a.dataset.open));
      }
    };
  }

  // ---------- Vista: una categoría con sus productos ----------
  function renderDetail(c) {
    setParams({ id: c.id });
    const list = productsOf(c);
    const parent = c.parentId ? byId(c.parentId) : null;
    const kids = children(c.id);
    $("#main").innerHTML = `
      <div class="crumb"><a href="${link("categorias")}" id="back">${icon("back")} Categorías</a>${parent ? ` / <a href="${link("categorias", { id: parent.id })}" data-open="${parent.id}">${esc(parent.name)}</a>` : ""}</div>
      <div class="card chead">
        <div class="img"${imgStyle(c)}>${c.displayImageUrl ? "" : icon("image")}</div>
        <div><h1>${esc(c.name)}</h1>
          <div class="stats"><div><b>${list.length}</b>productos</div><div><b>${list.filter((p) => p.isActive).length}</b>visibles</div><div><b>${list.filter((p) => !p.images.length).length}</b>sin foto</div></div>
          <p class="mu" style="margin:10px 0 0">${badge(c.isActive, "Visible en la tienda", "Oculta en la tienda")} · ${imgSource(c)}</p></div>
        <div class="quick" style="flex-direction:column">
          ${canEdit ? `<button class="btn ln" id="edit">${icon("edit")} Editar categoría</button>` : ""}
          ${user.can("products.create") && !kids.length ? `<a class="btn red" href="${link("productos", { new: 1, cat: c.id })}">${icon("plus")} Agregar producto aquí</a>` : ""}
          <a class="btn ghost" href="${link("productos", { cat: c.id })}">${icon("filter")} Abrir en Productos</a>
        </div>
      </div>
      ${kids.length ? `<div class="group" style="margin:0 0 22px"><div class="gh"><h2>Subcategorías</h2></div><div class="cgrid">${kids.map(card).join("")}</div></div>` : ""}
      <div class="card">
        <div class="filters"><div class="search">${icon("search")}<input type="search" id="q" placeholder="Buscar en ${esc(c.name)}…"></div></div>
        <table class="rtable"><thead><tr><th style="width:64px"></th><th>Producto</th>${kids.length ? '<th class="hide-sm">Subcategoría</th>' : ""}<th>Precio</th><th class="hide-sm">Estado</th><th></th></tr></thead><tbody id="rows"></tbody></table>
      </div>
      <dialog class="drawer" id="dlg"></dialog>`;
    $$(".ccard svg.flip").forEach((s) => (s.style.transform = "scaleX(-1)"));
    const paint = (term = "") => {
      const rows = list.filter((p) => p.name.toLowerCase().includes(term));
      $("#rows").innerHTML = rows.length
        ? rows
            .map(
              (p) => `<tr><td>${thumb(p.images[0]?.url)}</td>
            <td><div class="name"><b>${esc(p.name)}</b><span>${esc(p.brands.map((b) => b.name).join(" / ") || "Sin marca")}</span></div></td>
            ${kids.length ? `<td class="hide-sm">${esc(p.category.name)}</td>` : ""}
            <td class="cell-price">${priceText(p.price)}</td><td class="hide-sm">${badge(p.isActive)}</td>
            <td class="cell-acts"><div class="acts"><a class="btn ghost ic" href="${link("productos", { cat: c.id, edit: p.id })}" title="Editar producto">${icon("edit")}</a></div></td></tr>`,
            )
            .join("")
        : `<tr><td colspan="6" class="empty"><b>${list.length ? "Sin coincidencias" : "Esta categoría aún no tiene productos"}</b></td></tr>`;
    };
    paint();
    $("#q").oninput = (e) => paint(e.target.value.trim().toLowerCase());
    $("#back").onclick = (e) => (e.preventDefault(), renderList());
    if ($("#edit")) $("#edit").onclick = () => openEditor(c);
    $("#main").onclick = (e) => {
      const a = e.target.closest("[data-open]");
      if (a) {
        e.preventDefault();
        renderDetail(byId(a.dataset.open));
      }
    };
  }

  // ---------- Editor lateral ----------
  function renderImage(c, el) {
    if (!c) {
      el.innerHTML = `<h3>${icon("image")} Imagen</h3><p class="hint">Guarda la categoría y después podrás subir su imagen.</p>`;
      return;
    }
    el.innerHTML = `<h3>${icon("image")} Imagen</h3>
      <div class="imgbox"><div><div class="pv"${imgStyle(c)}>${c.displayImageUrl ? "" : icon("image")}</div><div class="src">${imgSource(c)}</div></div>
        <div class="stack">
          <div class="drop wide">${icon("camera")}<span>${c.imageUrl ? "Cambiar imagen" : "Subir imagen propia"}</span><small>Opcional · JPG, PNG o WEBP</small></div>
          ${c.imageUrl ? `<button type="button" class="btn ln sm" id="rmimg">${icon("trash")} Quitar imagen propia</button>` : ""}
        </div></div>`;
    const after = async (updated) => {
      await load();
      Object.assign(c, updated);
      renderImage(c, el);
    };
    dropZone($(".drop", el), (file) => run(async () => after(await AdminApi.post(`categories/${c.id}/image`, fileForm(file))), "Imagen actualizada"));
    if ($("#rmimg", el)) $("#rmimg", el).onclick = () => run(async () => after(await AdminApi.del(`categories/${c.id}/image`)), "Imagen quitada");
  }

  function openEditor(c) {
    const dlg = $("#dlg");
    const v = c || { name: "", parentId: null, sortOrder: categories.length, useProductImage: true, isActive: true };
    const parents = roots().filter((r) => r.id !== v.id && !r.productCount);
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${c ? "Editar categoría" : "Nueva categoría"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="db">
        <div class="sec"><h3>${icon("folder")} Datos</h3>
          <label class="f">Nombre<input name="name" value="${esc(v.name)}" required><span class="ferr" data-err="name"></span></label>
          <div class="row2">
            <label class="f">Dentro de<select name="parentId"><option value="">— Es una categoría principal —</option>${parents.map((r) => `<option value="${r.id}"${v.parentId === r.id ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select><span class="hint">Las subcategorías salen con sangría en el menú de la tienda.</span><span class="ferr" data-err="parentId"></span></label>
            <label class="f">Orden en el menú<input type="number" name="sortOrder" min="0" value="${v.sortOrder ?? 0}"></label>
          </div>
          <label class="sw"><input type="checkbox" name="isActive"${v.isActive ? " checked" : ""}> Visible en la tienda</label>
        </div>
        <div class="sec" id="imgsec"></div>
        <div class="sec">
          <label class="sw"><input type="checkbox" name="useProductImage"${v.useProductImage ? " checked" : ""}> Si no tiene imagen propia, usar la foto de su primer producto</label>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p>
        ${c && canEdit ? `<button type="button" class="btn danger" id="del" title="Eliminar">${icon("trash")}</button>` : ""}
        <button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red" id="save">${c ? "Guardar cambios" : "Crear categoría"}</button></div>
    </form>`;
    renderImage(c, $("#imgsec", dlg));
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    if ($("#del", dlg))
      $("#del", dlg).onclick = async () => {
        if (await confirmBox(`¿Eliminar “${c.name}”?`, "Solo se puede si no tiene productos ni subcategorías.")) {
          const ok = await run(() => AdminApi.del(`categories/${c.id}`), "Categoría eliminada").then(() => true, () => false);
          if (!ok) return;
          await load();
          setParams({});
          dlg.close();
        }
      };
    const form = $("form", dlg);
    form.onsubmit = async (e) => {
      e.preventDefault();
      $$("[data-err]", dlg).forEach((x) => (x.textContent = ""));
      const el = form.elements;
      const body = {
        name: el.name.value,
        parentId: numOrNull(el.parentId.value),
        sortOrder: numOrNull(el.sortOrder.value),
        isActive: el.isActive.checked,
        useProductImage: el.useProductImage.checked,
      };
      try {
        const saved = c ? await AdminApi.put(`categories/${c.id}`, body) : await AdminApi.post("categories", body);
        toast(c ? "Cambios guardados" : "Categoría creada");
        await load();
        if (c) dlg.close();
        else {
          renderList();
          openEditor(byId(saved.id)); // sigue abierta para subir imagen
        }
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = dlg.querySelector(`[data-err="${k}"]`);
          if (x) x.textContent = m;
        });
      }
    };
    // Al cerrar se vuelve a dibujar la vista con los datos nuevos
    dlg.onclose = () => {
      const cur = byId(params().id);
      cur ? renderDetail(cur) : renderList();
    };
    dlg.showModal();
  }

  await load();
  const start = byId(params().id);
  start ? renderDetail(start) : renderList();
};
