// ============================================================
// Panel · Productos: filtros (se guardan en la dirección), orden,
// páginas, mostrar/ocultar rápido y editor con fotos.
// ============================================================
Pages.products = async () => {
  const user = await requireUser();
  const PER_PAGE = 30;
  let products = [], categories = [], brands = [], types = [];
  const start = params(); // ?edit=ID abre un producto · ?new=1 abre uno nuevo
  const f = { q: "", cat: "", brand: "", type: "", status: "", photo: "", price: "", featured: "", sort: "", page: 1, ...start };
  delete f.edit;
  delete f.new;
  f.page = +f.page || 1;

  // ---------- Datos ----------
  const load = async () => {
    [products, categories, brands, types] = await Promise.all([
      AdminApi.get("admin/products"),
      AdminApi.get("admin/categories"),
      AdminApi.get("admin/brands"),
      AdminApi.get("product-types"),
    ]);
  };
  const children = (id) => categories.filter((c) => c.parentId === id);
  const roots = () => categories.filter((c) => c.parentId === null);
  const catName = (id) => categories.find((c) => c.id == id)?.name || "";
  const catIds = (id) => [+id, ...children(+id).map((c) => c.id)];
  // Datos completos de un producto (para cambios rápidos como mostrar/ocultar)
  const payloadOf = (p, over = {}) => ({
    name: p.name, description: p.description, categoryId: p.category.id, type: p.type?.name || null,
    brandIds: p.brands.map((b) => b.id), price: p.price, compareAtPrice: p.compareAtPrice,
    isFeatured: p.isFeatured, isActive: p.isActive, ...over,
  });

  // ---------- Filtros ----------
  const FILTERS = {
    status: { label: "Estado", opts: { active: "Visibles", hidden: "Ocultos" }, test: (p, v) => (v === "active" ? p.isActive : !p.isActive) },
    photo: { label: "Foto", opts: { with: "Con foto", none: "Sin foto" }, test: (p, v) => (v === "with" ? p.images.length > 0 : !p.images.length) },
    price: { label: "Precio", opts: { with: "Con precio", none: "Consultar precio" }, test: (p, v) => (v === "with" ? p.price != null : p.price == null) },
    featured: { label: "Etiqueta", opts: { 1: "Más vendido" }, test: (p) => p.isFeatured },
  };
  const SORTS = { "": "Relevancia", name: "Nombre A-Z", "price-asc": "Menor precio", "price-desc": "Mayor precio", recent: "Editados recientemente" };
  const filtered = () => {
    const q = f.q.trim().toLowerCase();
    const ids = f.cat ? catIds(f.cat) : null;
    const list = products.filter(
      (p) =>
        (!q || [p.name, p.description, p.category.name, p.type?.name, ...p.brands.map((b) => b.name)].join(" ").toLowerCase().includes(q)) &&
        (!ids || ids.includes(p.category.id)) &&
        (!f.brand || p.brands.some((b) => b.id == f.brand)) &&
        (!f.type || (f.type === "none" ? !p.type : p.type?.id == f.type)) &&
        Object.entries(FILTERS).every(([k, d]) => !f[k] || d.test(p, f[k])),
    );
    const by = {
      name: (a, b) => a.name.localeCompare(b.name, "es"),
      "price-asc": (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9),
      "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
      recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    }[f.sort];
    return by ? [...list].sort(by) : list;
  };
  const catOptions = (sel, leafOnly) =>
    roots()
      .map((r) => {
        const kids = children(r.id);
        if (!kids.length) return `<option value="${r.id}"${sel == r.id ? " selected" : ""}>${esc(r.name)}</option>`;
        return `<optgroup label="${esc(r.name)}">${leafOnly ? "" : `<option value="${r.id}"${sel == r.id ? " selected" : ""}>${esc(r.name)} (todas)</option>`}${kids
          .map((k) => `<option value="${k.id}"${sel == k.id ? " selected" : ""}>${esc(k.name)}</option>`)
          .join("")}</optgroup>`;
      })
      .join("");

  await load();

  // ---------- Página ----------
  $("#main").innerHTML = `
    <div class="sticky">
      <div class="ph"><div class="tt"><h1>Productos</h1><p id="sub"></p></div>
        ${user.can("products.create") ? `<button class="btn red" id="new">${icon("plus")} Agregar producto</button>` : ""}</div>
      <div class="card filters-card"><div class="filters">
        <div class="search">${icon("search")}<input type="search" id="q" placeholder="Buscar por nombre, marca, tipo…" value="${esc(f.q)}"></div>
        <button type="button" class="btn ln ftoggle" id="ftoggle">${icon("filter")} Filtros</button>
        <select id="fcat"></select><select id="fbrand"></select><select id="ftype"></select>
        ${Object.entries(FILTERS).map(([k, d]) => `<select data-f="${k}"><option value="">${d.label}: todos</option>${Object.entries(d.opts).map(([v, l]) => `<option value="${v}"${f[k] == v ? " selected" : ""}>${l}</option>`).join("")}</select>`).join("")}
        <select id="fsort">${Object.entries(SORTS).map(([v, l]) => `<option value="${v}"${f.sort === v ? " selected" : ""}>Orden: ${l}</option>`).join("")}</select>
      </div><div class="chips" id="chips"></div></div>
    </div>
    <div class="card">
      <table class="rtable"><thead><tr><th style="width:64px"></th><th>Producto</th><th class="hide-sm">Categoría</th><th>Precio</th><th class="hide-sm">Estado</th><th></th></tr></thead><tbody id="rows"></tbody></table>
      <div class="tbl-foot"><span class="mu" id="count"></span><div class="pager" id="pager"></div></div>
    </div>
    <dialog class="sheet" id="dlg"></dialog>`;

  const fillSelects = () => {
    $("#fcat").innerHTML = `<option value="">Categoría: todas</option>${catOptions(f.cat, false)}`;
    $("#fbrand").innerHTML =
      `<option value="">Marca: todas</option>` +
      [...brands].sort((a, b) => a.name.localeCompare(b.name, "es")).map((b) => `<option value="${b.id}"${f.brand == b.id ? " selected" : ""}>${esc(b.name)}</option>`).join("");
    $("#ftype").innerHTML =
      `<option value="">Tipo: todos</option><option value="none"${f.type === "none" ? " selected" : ""}>— Sin tipo —</option>` +
      types.map((t) => `<option value="${t.id}"${f.type == t.id ? " selected" : ""}>${esc(t.name)}</option>`).join("");
  };

  const draw = () => {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    f.page = Math.min(f.page, pages);
    const slice = list.slice((f.page - 1) * PER_PAGE, f.page * PER_PAGE);
    setParams({ ...f, page: f.page > 1 ? f.page : "" });

    $("#sub").textContent = `${products.length} productos · ${products.filter((p) => p.isActive).length} visibles en la tienda`;
    const chips = [
      f.q && ["q", `“${f.q}”`],
      f.cat && ["cat", catName(f.cat)],
      f.brand && ["brand", brands.find((b) => b.id == f.brand)?.name],
      f.type && ["type", f.type === "none" ? "Sin tipo" : types.find((t) => t.id == f.type)?.name],
      ...Object.entries(FILTERS).map(([k, d]) => f[k] && [k, d.opts[f[k]]]),
    ].filter(Boolean);
    $("#chips").innerHTML = chips.length
      ? chips.map(([k, l]) => `<button class="chip" data-clear="${k}">${esc(l)} ${icon("x")}</button>`).join("") + `<button class="chip" data-clear="all">Limpiar todo</button>`
      : "";
    $("#chips").style.padding = chips.length ? "0 14px 12px" : "0";
    const active = chips.filter(([k]) => k !== "q").length;
    $("#ftoggle").innerHTML = `${icon("filter")} Filtros${active ? ` (${active})` : ""}`;

    $("#rows").innerHTML = slice.length
      ? slice
          .map(
            (p) => `<tr data-id="${p.id}">
          <td>${thumb(p.images[0]?.url)}</td>
          <td><div class="name"><b>${esc(p.name)}${p.isFeatured ? ` <span class="pill red">${icon("star")}Más vendido</span>` : ""}</b><span>${esc(p.brands.map((b) => b.name).join(" / ") || "Sin marca")}${p.images.length ? "" : " · sin foto"}${p.isActive ? "" : " · oculto"}</span></div></td>
          <td class="hide-sm"><div class="name"><b style="font-weight:500">${esc(p.category.name)}</b><span>${esc(p.type?.name || "")}</span></div></td>
          <td class="cell-price">${p.compareAtPrice ? `<span class="was">${money(p.compareAtPrice)}</span>` : ""}${priceText(p.price)}</td>
          <td class="hide-sm">${badge(p.isActive)}</td>
          <td class="cell-acts"><div class="acts">
            ${user.can("products.update") ? `<button class="btn ghost ic" data-vis title="${p.isActive ? "Ocultar de la tienda" : "Mostrar en la tienda"}">${icon(p.isActive ? "eyeOff" : "eye")}</button><button class="btn ghost ic" data-edit title="Editar">${icon("edit")}</button>` : ""}
            ${user.can("products.delete") ? `<button class="btn ghost ic hide-sm" data-del title="Eliminar">${icon("trash")}</button>` : ""}
          </div></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="6" class="empty"><b>No hay productos con esos filtros</b>Prueba quitando alguno.</td></tr>`;

    const from = list.length ? (f.page - 1) * PER_PAGE + 1 : 0;
    $("#count").textContent = `Mostrando ${from}–${Math.min(f.page * PER_PAGE, list.length)} de ${list.length}`;
    const nums = [...new Set([1, f.page - 1, f.page, f.page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    $("#pager").innerHTML =
      pages < 2
        ? ""
        : `<button data-page="${f.page - 1}"${f.page === 1 ? " disabled" : ""}>${icon("back")}</button>` +
          nums.map((n, i) => (i && n - nums[i - 1] > 1 ? "<span class='mu'>…</span>" : "") + `<button data-page="${n}"${n === f.page ? ' class="on"' : ""}>${n}</button>`).join("") +
          `<button data-page="${f.page + 1}"${f.page === pages ? " disabled" : ""} style="transform:scaleX(-1)">${icon("back")}</button>`;
  };
  const setF = (k, v) => {
    f[k] = v;
    f.page = 1;
    draw();
  };
  const refresh = async () => {
    await load();
    draw();
  };

  // ---------- Eventos ----------
  let qt;
  $("#q").oninput = (e) => {
    clearTimeout(qt);
    qt = setTimeout(() => setF("q", e.target.value.trim()), 180);
  };
  $("#ftoggle").onclick = () => $(".filters").classList.toggle("show");
  $("#fcat").onchange = (e) => setF("cat", e.target.value);
  $("#fbrand").onchange = (e) => setF("brand", e.target.value);
  $("#ftype").onchange = (e) => setF("type", e.target.value);
  $("#fsort").onchange = (e) => setF("sort", e.target.value);
  $$("[data-f]").forEach((s) => (s.onchange = () => setF(s.dataset.f, s.value)));
  $("#chips").onclick = (e) => {
    const k = e.target.closest("[data-clear]")?.dataset.clear;
    if (!k) return;
    (k === "all" ? ["q", "cat", "brand", "type", ...Object.keys(FILTERS)] : [k]).forEach((x) => (f[x] = ""));
    $("#q").value = f.q;
    fillSelects();
    $$("[data-f]").forEach((s) => (s.value = f[s.dataset.f]));
    setF("page", 1);
  };
  $("#pager").onclick = (e) => {
    const n = e.target.closest("[data-page]")?.dataset.page;
    if (n) {
      f.page = +n;
      draw();
      scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  if ($("#new")) $("#new").onclick = () => openEditor(null);
  $("#rows").onclick = async (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    const p = products.find((x) => x.id == tr.dataset.id);
    const b = e.target.closest("button");
    if (b?.dataset.del !== undefined) {
      if (await confirmBox(`¿Eliminar “${p.name}”?`, "Se borrará con sus fotos. Si solo quieres que no aparezca, mejor ocúltalo.")) {
        await run(() => AdminApi.del(`products/${p.id}`), "Producto eliminado").catch(() => {});
        await refresh();
      }
    } else if (b?.dataset.vis !== undefined) {
      await run(() => AdminApi.put(`products/${p.id}`, payloadOf(p, { isActive: !p.isActive })), p.isActive ? "Oculto de la tienda" : "Visible en la tienda").catch(() => {});
      await refresh();
    } else if (user.can("products.update")) openEditor(p);
  };

  // ---------- Editor ----------
  function brandPicker(el, selected) {
    let sel = [...selected];
    const paint = (term = "") => {
      $(".sel", el).innerHTML = sel.map((id) => `<button type="button" class="chip" data-rm="${id}">${esc(brands.find((b) => b.id === id)?.name)} ${icon("x")}</button>`).join("");
      $(".opts", el).innerHTML =
        brands
          .filter((b) => !sel.includes(b.id) && b.name.toLowerCase().includes(term.toLowerCase()))
          .map((b) => `<button type="button" data-add="${b.id}">${esc(b.name)}</button>`)
          .join("") || '<span class="mu" style="padding:6px">Sin coincidencias</span>';
    };
    el.innerHTML = `<div class="picker"><div class="sel"></div><input type="search" placeholder="Buscar marca para agregar…"><div class="opts"></div></div>`;
    const input = $("input", el);
    input.oninput = () => paint(input.value);
    el.onclick = (e) => {
      const add = e.target.closest("[data-add]")?.dataset.add,
        rm = e.target.closest("[data-rm]")?.dataset.rm;
      if (add) sel.push(+add);
      if (rm) sel = sel.filter((x) => x != rm);
      if (add || rm) paint(input.value);
    };
    paint();
    return () => sel;
  }

  // Columna de fotos: foto grande + miniaturas (tocar = ver, ★ = principal, × = quitar)
  function renderPhotos(p, el) {
    if (!p) {
      el.innerHTML = `<div class="mainpic"><div class="ph-empty">${icon("camera")}<span>Guarda el producto y después podrás agregar sus fotos aquí.</span></div></div>`;
      return;
    }
    let shown = 0;
    const after = async (updated) => {
      await refresh();
      renderPhotos(updated, el);
    };
    const paint = () => {
      const imgs = p.images;
      el.innerHTML = `<div class="mainpic">${imgs.length ? `<img src="${esc(img(imgs[shown]?.url || imgs[0].url))}" alt="">` : `<div class="ph-empty">${icon("camera")}<span>Este producto aún no tiene foto.</span></div>`}</div>
        <div class="gallery">${imgs
          .map(
            (it, k) => `<figure class="${k === 0 ? "main" : ""}" data-show="${k}"><img src="${esc(img(it.url))}" alt="">${k === 0 ? '<span class="tag">Principal</span>' : ""}
            <div class="ov">${k ? `<button type="button" data-main="${it.id}" title="Hacer principal">${icon("star")}</button>` : ""}<button type="button" data-rm="${it.id}" title="Quitar">${icon("x")}</button></div></figure>`,
          )
          .join("")}<div class="drop">${icon("plus")}<span>Agregar</span></div></div>
        <p class="hint" style="margin:0">La primera foto es la principal; la segunda aparece al pasar el cursor en la tienda. Puedes arrastrar fotos aquí.</p>`;
      dropZone($(".drop", el), (file) => act(async () => after(await AdminApi.post(`products/${p.id}/images`, fileForm(file))), "Foto agregada"));
    };
    const act = async (fn, ok) => {
      el.style.opacity = ".55";
      await run(fn, ok).catch(() => {});
      el.style.opacity = "";
    };
    el.onclick = async (e) => {
      const b = e.target.closest("button");
      if (b?.dataset.rm) {
        if (await confirmBox("¿Quitar esta foto?", "Se borrará del producto.", "Quitar")) act(async () => after(await AdminApi.del(`products/${p.id}/images/${b.dataset.rm}`)), "Foto quitada");
      } else if (b?.dataset.main) {
        const id = +b.dataset.main;
        act(async () => after(await AdminApi.put(`products/${p.id}/images/order`, { imageIds: [id, ...p.images.map((i) => i.id).filter((x) => x !== id)] })), "Foto principal actualizada");
      } else {
        const fig = e.target.closest("[data-show]");
        if (fig) {
          shown = +fig.dataset.show;
          $(".mainpic img", el).src = img(p.images[shown].url);
        }
      }
    };
    paint();
  }

  // Tipos: primero los que ya se usan en la categoría elegida
  const typeGroups = (categoryId) => {
    const used = [...new Set(products.filter((p) => p.category.id == categoryId && p.type).map((p) => p.type.name))].sort((a, b) => a.localeCompare(b, "es"));
    const rest = types.map((t) => t.name).filter((n) => !used.includes(n));
    return [
      used.length && { label: "Usados en esta categoría", items: used },
      { label: used.length ? "Otros tipos" : "Todos los tipos", items: rest },
    ].filter(Boolean);
  };

  function openEditor(p, presetCat) {
    const dlg = $("#dlg");
    const v = p ? payloadOf(p) : { name: "", categoryId: presetCat || "", type: "", brandIds: [], price: null, compareAtPrice: null, description: "", isFeatured: false, isActive: true };
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${p ? "Editar producto" : "Nuevo producto"}</h2>${p ? `<span class="hide-sm">${badge(p.isActive)}</span>` : ""}<button type="button" class="btn ghost ic" data-close title="Cerrar (Esc)">${icon("x")}</button></div>
      <div class="sb">
        <div class="pcol" id="photos"></div>
        <div class="fcol">
          <div class="sec"><h3>${icon("box")} Información</h3>
            <label class="f">Nombre<input name="name" value="${esc(v.name)}" required><span class="ferr" data-err="name"></span></label>
            <div class="row2">
              <label class="f">Categoría<select name="categoryId"><option value="">Elige…</option>${catOptions(v.categoryId, true)}</select><span class="ferr" data-err="categoryId"></span></label>
              <div class="f" style="display:grid;gap:6px;font-size:13px;font-weight:600;color:var(--ink-2)">Tipo<div id="typesel"></div><span class="hint">Elige de la lista o escribe uno nuevo.</span></div>
            </div>
          </div>
          <div class="sec"><h3>${icon("dollar")} Precio</h3>
            <div class="row2">
              <label class="f">Precio (MXN)<input type="number" name="price" min="0" step="any" value="${v.price ?? ""}" placeholder="Vacío = Consultar precio"><span class="ferr" data-err="price"></span></label>
              <label class="f">Precio anterior<input type="number" name="compareAtPrice" min="0" step="any" value="${v.compareAtPrice ?? ""}" placeholder="Opcional, se ve tachado"><span class="ferr" data-err="compareAtPrice"></span></label>
            </div>
          </div>
          <div class="sec"><h3>${icon("tag")} Marcas</h3><div id="brandsel"></div><span class="ferr" data-err="brandIds"></span></div>
          <div class="sec"><h3>${icon("edit")} Descripción</h3>
            <label class="f"><textarea name="description" rows="6">${esc(v.description || "")}</textarea><span class="hint">Los renglones que empiezan con * o con un número se muestran como lista (útil para aromas).</span></label>
          </div>
          <div class="sec"><h3>${icon("eye")} Visibilidad</h3>
            <label class="sw"><input type="checkbox" name="isActive"${v.isActive ? " checked" : ""}> Visible en la tienda</label>
            <label class="sw"><input type="checkbox" name="isFeatured"${v.isFeatured ? " checked" : ""}> Etiqueta “Más vendido”</label>
          </div>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p>
        ${p && user.can("products.delete") ? `<button type="button" class="btn danger" id="del" title="Eliminar producto">${icon("trash")}</button>` : ""}
        <button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red" id="save">${p ? "Guardar cambios" : "Crear producto"}</button></div>
    </form>`;
    const form = $("form", dlg);
    const getBrands = brandPicker($("#brandsel", dlg), v.brandIds);
    let getType = combo($("#typesel", dlg), { name: "type", value: v.type || "", groups: typeGroups(v.categoryId), placeholder: "Ej. Pomadas", createLabel: "Crear tipo" });
    form.elements.categoryId.onchange = () => {
      const keep = getType();
      getType = combo($("#typesel", dlg), { name: "type", value: keep, groups: typeGroups(form.elements.categoryId.value), placeholder: "Ej. Pomadas", createLabel: "Crear tipo" });
    };
    renderPhotos(p, $("#photos", dlg));
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    if ($("#del", dlg))
      $("#del", dlg).onclick = async () => {
        if (await confirmBox(`¿Eliminar “${p.name}”?`, "Se borrará con sus fotos.")) {
          await run(() => AdminApi.del(`products/${p.id}`), "Producto eliminado").catch(() => {});
          dlg.close();
          refresh();
        }
      };
    form.onsubmit = async (e) => {
      e.preventDefault();
      $$("[data-err]", dlg).forEach((x) => (x.textContent = ""));
      $("#ferr", dlg).textContent = "";
      const el = form.elements;
      const body = {
        name: el.name.value,
        categoryId: numOrNull(el.categoryId.value),
        type: getType() || null,
        brandIds: getBrands(),
        price: numOrNull(el.price.value),
        compareAtPrice: numOrNull(el.compareAtPrice.value),
        description: el.description.value,
        isActive: el.isActive.checked,
        isFeatured: el.isFeatured.checked,
      };
      $("#save", dlg).disabled = true;
      try {
        const saved = p ? await AdminApi.put(`products/${p.id}`, body) : await AdminApi.post("products", body);
        toast(p ? "Cambios guardados" : "Producto creado");
        await refresh();
        if (p) dlg.close();
        else openEditor(products.find((x) => x.id === saved.id) || saved); // sigue abierto para agregar fotos
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = dlg.querySelector(`[data-err="${k}"]`);
          if (x) x.textContent = m;
        });
      } finally {
        $("#save", dlg).disabled = false;
      }
    };
    if (!dlg.open) dlg.showModal();
    form.elements.name.focus();
  }

  fillSelects();
  draw();
  // Abrir directo desde otra sección: #/productos?edit=ID o ?new=1&cat=ID
  if (start.edit) {
    const p = products.find((x) => x.id == start.edit);
    if (p) openEditor(p);
  } else if (start.new && user.can("products.create")) openEditor(null, start.cat);
};
