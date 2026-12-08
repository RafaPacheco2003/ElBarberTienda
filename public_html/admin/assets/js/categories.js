// ============================================================
// Panel · Categorías: recuadros de "Compra por categoría" de la portada
// (imagen, título y orden arrastrando), tarjetas con imagen, detalle con los
// productos de cada categoría y editor (imagen propia o foto del primer producto).
// ============================================================
Pages.categories = async () => {
  const user = await requireUser();
  const canEdit = user.can("categories.manage");
  let categories = [], products = [], banners = [];

  const load = async () => {
    [categories, products, banners] = await Promise.all([
      AdminApi.get("admin/categories"),
      user.can("products.view") ? AdminApi.get("admin/products") : Promise.resolve([]),
      AdminApi.get("admin/category-banners"),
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
  const imgSource = (c) =>
    c.imageMissing ? "⚠️ Falta el archivo de la imagen propia: súbela de nuevo" : c.imageUrl ? "Imagen propia" : c.displayImageUrl ? "Foto del primer producto" : "Sin imagen";

  // Asa para arrastrar + flechas (las flechas se ven en celular y tablet)
  const sortCtl = () =>
    `<span class="sort-ctl"><span class="grip" data-grip title="Arrastra para cambiar el orden">${icon("grip")}</span>` +
    `<button type="button" class="mv" data-move="-1" title="Mover antes">${icon("back")}</button><button type="button" class="mv" data-move="1" title="Mover después">${icon("back", "flip")}</button></span>`;

  // ---------- Vista: todas las categorías ----------
  // sortable: en la lista principal se pueden arrastrar (el orden es el del menú de la tienda)
  const card = (c, sortable = false) => `<a class="card ccard${c.isActive ? "" : " off"}" href="${link("categorias", { id: c.id })}" data-open="${c.id}"${sortable && canEdit ? ` data-sort="${c.id}" draggable="false"` : ""}>
      <div class="img${c.displayImageUrl ? "" : " none"}"${imgStyle(c)}>${c.displayImageUrl ? "" : icon("image")}${c.isActive ? "" : '<span class="pill off">Oculta</span>'}${sortable && canEdit ? sortCtl() : ""}</div>
      <div class="bd"><div class="name"><b>${esc(c.name)}</b><span>${c.totalProducts} productos${children(c.id).length ? ` · ${children(c.id).length} subcategorías` : ""}</span></div>${icon("back", "flip")}</div>
    </a>`;

  // Entrar a una categoría es un ENLACE normal (#/categorias?id=…), igual que el menú lateral:
  // así el botón "atrás" del navegador o del celular regresa a la lista. Al cambiar la dirección
  // dentro de esta sección, app.js llama a update() y solo se redibuja (sin volver a cargar).
  let showingList = false, fromList = false;
  function renderList() {
    showingList = true;
    setParams({});
    const groups = roots().filter((r) => children(r.id).length);
    $("#main").innerHTML = `
      <div class="sticky"><div class="ph"><div class="tt"><h1>Categorías</h1><p>${categories.length} categorías · toca una para ver sus productos.</p></div>
        ${canEdit ? `<button class="btn red" id="new">${icon("plus")} Agregar categoría</button>` : ""}</div></div>
      <div class="group" style="margin-top:0"><div class="gh"><h2>Compra por categoría <span class="mu">· portada de la tienda</span></h2>
          ${canEdit ? `<button class="btn ln sm" id="newb">${icon("plus")} Agregar recuadro</button>` : ""}</div>
        <p class="mu" style="margin:-4px 0 12px">${canEdit ? "Toca un recuadro para ver sus productos. Arrástralo (o usa las flechas) para cambiar el orden y toca la cámara para cambiar la imagen." : "Recuadros que se ven en la portada, en este orden. Toca uno para ver sus productos."}</p>
        <div class="bgrid" id="bgrid">${banners.map(bannerCard).join("") || `<div class="card empty"><b>Sin recuadros</b>Agrega el primero.</div>`}</div></div>
      <div class="group"><div class="gh"><h2>Todas las categorías</h2></div>
        ${canEdit ? `<p class="mu" style="margin:-4px 0 12px">Arrastra las tarjetas (o usa las flechas) para cambiar el orden del menú de la tienda.</p>` : ""}
      <div class="cgrid" data-group>${roots().map((c) => card(c, true)).join("")}</div></div>
      ${groups
        .map(
          (g) => `<div class="group"><div class="gh"><h2>Dentro de ${esc(g.name)}</h2><span class="mu">${children(g.id).length} subcategorías</span></div>
          <div class="cgrid" data-group>${children(g.id).map((c) => card(c, true)).join("")}</div></div>`,
        )
        .join("")}
      <dialog class="drawer" id="dlg"></dialog>`;
    $$(".ccard .bd svg.flip").forEach((s) => (s.style.transform = "scaleX(-1)"));
    if ($("#new")) $("#new").onclick = () => openEditor(null);
    if ($("#newb")) $("#newb").onclick = () => openBanner(null);
    $("#main").onclick = (e) => {
      // Las tarjetas [data-open] son enlaces: el navegador cambia la dirección y app.js llama a update()
      const b = e.target.closest("[data-bedit]");
      if (b) return openBanner(banners.find((x) => x.id == b.dataset.bedit));
      // Un clic en el recuadro abre los productos de su categoría (igual que las tarjetas de abajo)
      const bc = e.target.closest(".bcard");
      if (bc && !e.target.closest("button, .drop, [data-grip]")) {
        const cat = byId(banners.find((x) => x.id == bc.dataset.id)?.categoryId);
        location.hash = cat ? link("categorias", { id: cat.id }) : link("productos");
      }
    };
    if (canEdit) {
      // Cambiar la imagen directo desde la tarjeta
      $$("[data-bimg]").forEach((el) =>
        dropZone(el, (file) =>
          run(async () => {
            const saved = await AdminApi.post(`category-banners/${el.dataset.bimg}/image`, fileForm(file));
            banners = banners.map((x) => (x.id === saved.id ? saved : x));
            renderList();
          }, "Imagen actualizada").catch(() => {}),
        ),
      );
      $$(".cgrid[data-group]").forEach((grid) =>
        sortable(grid, (ids) =>
          run(async () => (categories = await AdminApi.put("categories/order", { ids })), "Orden actualizado").catch(async () => (await load(), renderList())),
        ),
      );
      sortable($("#bgrid"), (ids) =>
        run(async () => (banners = await AdminApi.put("category-banners/order", { ids })), "Orden actualizado").catch(() => renderList()),
      );
    }
  }

  // ---------- "Compra por categoría" (recuadros de la portada) ----------
  const bannerCat = (b) => (b.categoryId == null ? "Todos los productos" : byId(b.categoryId)?.name || "Categoría borrada");
  const bannerCard = (b) => `<div class="card bcard${b.isWide ? " w" : ""}${b.isActive ? "" : " off"}" data-id="${b.id}"${canEdit ? ` data-sort="${b.id}"` : ""} title="Ver productos de ${esc(bannerCat(b))}" style="background-image:url('${esc(img(b.imageUrl))}')">
      ${canEdit ? sortCtl() : ""}
      <div class="bc-tx"><small>${esc(bannerCat(b))}</small><b>${esc(b.title)}</b>
        <div class="pills">${b.imageMissing ? '<span class="pill red">Falta la imagen · súbela de nuevo</span>' : ""}${b.isWide ? '<span class="pill">Ancho</span>' : ""}${b.isActive ? "" : '<span class="pill off">Oculto</span>'}</div></div>
      ${canEdit ? `<div class="bc-acts"><div class="drop bc-img" data-bimg="${b.id}" title="Cambiar imagen">${icon("camera")}</div>
        <button type="button" class="btn ghost ic" data-bedit="${b.id}" title="Editar">${icon("edit")}</button></div>` : ""}
    </div>`;

  function openBanner(b) {
    const dlg = $("#dlg");
    const v = b || { title: "", categoryId: null, isWide: false, isActive: true };
    let file = null; // imagen elegida para un recuadro nuevo
    const opts = categories
      .map((c) => `<option value="${c.id}"${v.categoryId === c.id ? " selected" : ""}>${c.parentId ? "— " : ""}${esc(c.name)}</option>`)
      .join("");
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${b ? "Editar recuadro" : "Nuevo recuadro"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="db">
        <div class="sec"><h3>${icon("image")} Imagen de portada</h3>
          <div class="bpv${v.isWide ? " w" : ""}" id="bpv"${b ? ` style="background-image:url('${esc(img(b.imageUrl))}')"` : ""}>${b ? "" : icon("image")}</div>
          <div class="drop wide" id="bdrop" style="margin-top:10px">${icon("camera")}<span>${b ? "Cambiar imagen" : "Elegir imagen"}</span><small>JPG, PNG o WEBP · horizontal se ve mejor</small></div>
          <span class="ferr" data-err="image"></span>
        </div>
        <div class="sec"><h3>${icon("folder")} Datos</h3>
          <label class="f">Categoría<select name="categoryId"><option value="">Todos los productos</option>${opts}</select><span class="hint">Al tocar el recuadro se abre la tienda en esta categoría.</span><span class="ferr" data-err="categoryId"></span></label>
          <label class="f">Título<input name="title" value="${esc(v.title)}" maxlength="100" required><span class="ferr" data-err="title"></span></label>
          <label class="sw"><input type="checkbox" name="isWide"${v.isWide ? " checked" : ""}> Recuadro ancho (ocupa dos lugares)</label>
          <label class="sw"><input type="checkbox" name="isActive"${v.isActive ? " checked" : ""}> Visible en la tienda</label>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p>
        ${b ? `<button type="button" class="btn danger" id="del" title="Eliminar">${icon("trash")}</button>` : ""}
        <button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red">${b ? "Guardar cambios" : "Crear recuadro"}</button></div>
    </form>`;
    const form = $("form", dlg), el = form.elements, pv = $("#bpv", dlg);
    const showPreview = (url) => ((pv.style.backgroundImage = `url('${url}')`), (pv.innerHTML = ""));
    el.isWide.onchange = () => pv.classList.toggle("w", el.isWide.checked);
    // Si el título está vacío, se llena con el nombre de la categoría
    el.categoryId.onchange = () => {
      if (!el.title.value.trim()) el.title.value = el.categoryId.value ? byId(el.categoryId.value)?.name || "" : "Todos los productos";
    };
    dropZone($("#bdrop", dlg), (f) => {
      if (!b) return (file = f), showPreview(URL.createObjectURL(f));
      run(async () => {
        const saved = await AdminApi.post(`category-banners/${b.id}/image`, fileForm(f));
        Object.assign(b, saved);
        showPreview(img(saved.imageUrl));
      }, "Imagen actualizada").catch(() => {});
    });
    $$("[data-close]", dlg).forEach((x) => (x.onclick = () => dlg.close()));
    if ($("#del", dlg))
      $("#del", dlg).onclick = async () => {
        if (!(await confirmBox(`¿Eliminar “${b.title}”?`, "El recuadro desaparece de la portada. La categoría y sus productos no se borran."))) return;
        if (await run(() => AdminApi.del(`category-banners/${b.id}`), "Recuadro eliminado").then(() => true, () => false)) dlg.close();
      };
    form.onsubmit = async (e) => {
      e.preventDefault();
      $$("[data-err]", dlg).forEach((x) => (x.textContent = ""));
      $("#ferr", dlg).textContent = "";
      const body = { title: el.title.value, categoryId: numOrNull(el.categoryId.value), isWide: el.isWide.checked, isActive: el.isActive.checked };
      try {
        if (b) await AdminApi.put(`category-banners/${b.id}`, body);
        else {
          if (!file) throw Object.assign(new Error("Elige la imagen del recuadro."), { errors: { image: "Es obligatoria." } });
          await AdminApi.post("category-banners", fileForm(file, { ...body, categoryId: body.categoryId ?? "", isWide: body.isWide ? 1 : 0, isActive: body.isActive ? 1 : 0 }));
        }
        toast(b ? "Cambios guardados" : "Recuadro creado");
        dlg.close();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = dlg.querySelector(`[data-err="${k}"]`);
          if (x) x.textContent = m;
        });
      }
    };
    dlg.onclose = async () => {
      await load();
      renderList();
    };
    dlg.showModal();
  }

  // ---------- Vista: una categoría con sus productos ----------
  function renderDetail(c) {
    showingList = false;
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
      ${kids.length ? `<div class="group" style="margin:0 0 22px"><div class="gh"><h2>Subcategorías</h2></div><div class="cgrid">${kids.map((k) => card(k)).join("")}</div></div>` : ""}
      <div class="card">
        <div class="filters"><div class="search">${icon("search")}<input type="search" id="q" placeholder="Buscar en ${esc(c.name)}…"></div></div>
        <table class="rtable"><thead><tr><th style="width:64px"></th><th>Producto</th>${kids.length ? '<th class="hide-sm">Subcategoría</th>' : ""}<th>Precio</th><th class="hide-sm">Estado</th><th></th></tr></thead><tbody id="rows"></tbody></table>
      </div>
      <dialog class="drawer" id="dlg"></dialog>`;
    $$(".ccard .bd svg.flip").forEach((s) => (s.style.transform = "scaleX(-1)"));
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
    // "‹ Categorías": si se llegó desde la lista, es lo mismo que "atrás" (no deja pasos de más)
    $("#back").onclick = (e) => fromList && (e.preventDefault(), history.back());
    if ($("#edit")) $("#edit").onclick = () => openEditor(c);
    $("#main").onclick = null;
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
  const show = () => {
    const c = byId(params().id);
    if (!c) return renderList();
    fromList = showingList;
    renderDetail(c);
    scrollTo(0, 0);
  };
  show();
  return { update: show };
};
