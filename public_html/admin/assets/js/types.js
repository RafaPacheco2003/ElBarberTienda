// ============================================================
// Panel · Tipos de producto: crear, renombrar, ver sus productos y
// eliminar (pasando sus productos a otro tipo o dejándolos sin tipo).
// ============================================================
Pages.types = async () => {
  const user = await requireUser();
  const canEdit = user.can("types.manage");
  let types = [];
  let term = "";
  const load = async () => (types = await AdminApi.get("admin/product-types"));
  await load();

  $("#main").innerHTML = `
    <div class="sticky">
      <div class="ph"><div class="tt"><h1>Tipos de producto</h1><p id="sub"></p></div>
        ${canEdit ? `<button class="btn red" id="new">${icon("plus")} Agregar tipo</button>` : ""}</div>
      <div class="card filters-card"><div class="filters"><div class="search">${icon("search")}<input type="search" id="q" placeholder="Buscar tipo…"></div>
        <select id="fsort"><option value="name">Orden: Nombre A-Z</option><option value="count">Orden: Más productos</option><option value="empty">Orden: Sin productos primero</option></select></div></div>
    </div>
    <div class="card">
      <table class="rtable"><thead><tr><th>Tipo</th><th>Productos</th><th></th></tr></thead><tbody id="rows"></tbody></table>
      <div class="tbl-foot"><span class="mu" id="count"></span></div>
    </div>
    <dialog class="drawer" id="dlg"></dialog>`;

  const draw = () => {
    const sort = $("#fsort").value;
    const list = types
      .filter((t) => t.name.toLowerCase().includes(term))
      .sort((a, b) => (sort === "count" ? b.productCount - a.productCount : sort === "empty" ? a.productCount - b.productCount : 0) || a.name.localeCompare(b.name, "es"));
    $("#sub").textContent = `${types.length} tipos · se usan en el filtro “Tipo” de la tienda.`;
    $("#rows").innerHTML = list.length
      ? list
          .map(
            (t) => `<tr data-id="${t.id}">
          <td><div class="name"><b>${esc(t.name)}</b><span>${esc(t.slug)}</span></div></td>
          <td class="cell-price">${t.productCount ? `<a class="pill" href="${link("productos", { type: t.id })}">${t.productCount} productos ${icon("ext")}</a>` : '<span class="pill warn">Sin productos</span>'}</td>
          <td class="cell-acts"><div class="acts">${canEdit ? `<button class="btn ghost ic" data-edit title="Renombrar">${icon("edit")}</button><button class="btn ghost ic" data-del title="Eliminar">${icon("trash")}</button>` : ""}</div></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="3" class="empty"><b>Sin resultados</b></td></tr>`;
    $("#count").textContent = `${list.length} de ${types.length}`;
  };
  const refresh = async () => {
    await load();
    draw();
  };

  $("#q").oninput = (e) => {
    term = e.target.value.trim().toLowerCase();
    draw();
  };
  $("#fsort").onchange = draw;
  if ($("#new")) $("#new").onclick = () => openEditor(null);
  $("#rows").onclick = (e) => {
    const tr = e.target.closest("tr[data-id]"), b = e.target.closest("button");
    if (!tr || !b) return;
    const t = types.find((x) => x.id == tr.dataset.id);
    if (b.dataset.edit !== undefined) openEditor(t);
    if (b.dataset.del !== undefined) openDelete(t);
  };

  // Crear o renombrar
  function openEditor(t) {
    const dlg = $("#dlg");
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${t ? "Renombrar tipo" : "Nuevo tipo"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="db"><div class="sec">
        <label class="f">Nombre<input name="name" value="${esc(t?.name || "")}" placeholder="Ej. Pomadas" required><span class="ferr" data-err="name"></span></label>
        ${t?.productCount ? `<p class="hint">El cambio se verá en sus ${t.productCount} productos y en el filtro de la tienda.</p>` : ""}
      </div></div>
      <div class="df"><p class="err" id="ferr"></p><button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red">${t ? "Guardar" : "Crear tipo"}</button></div>
    </form>`;
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    const form = $("form", dlg);
    form.onsubmit = async (e) => {
      e.preventDefault();
      $("[data-err=name]", dlg).textContent = "";
      try {
        t ? await AdminApi.put(`product-types/${t.id}`, { name: form.elements.name.value }) : await AdminApi.post("product-types", { name: form.elements.name.value });
        toast(t ? "Tipo renombrado" : "Tipo creado");
        dlg.close();
        refresh();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        if (err.errors?.name) $("[data-err=name]", dlg).textContent = err.errors.name;
      }
    };
    dlg.showModal();
    form.elements.name.focus();
  }

  // Eliminar: si tiene productos, se elige a qué tipo pasarlos (sirve para unir tipos repetidos)
  function openDelete(t) {
    const dlg = $("#dlg");
    const others = types.filter((x) => x.id !== t.id);
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>Eliminar “${esc(t.name)}”</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="db"><div class="sec">
        ${t.productCount
          ? `<p style="margin:0">Este tipo tiene <b>${t.productCount} productos</b>. ¿Qué hacemos con ellos?</p>
             <label class="f">Pasar sus productos a<select name="moveTo"><option value="">Elige un tipo…</option>${others.map((o) => `<option value="${o.id}">${esc(o.name)} (${o.productCount})</option>`).join("")}<option value="none">— Dejarlos sin tipo —</option></select>
             <span class="hint">Útil para unir tipos repetidos, por ejemplo “Pomada” dentro de “Pomadas”.</span><span class="ferr" data-err="moveTo"></span></label>`
          : `<p style="margin:0">Este tipo no tiene productos. Se puede eliminar sin afectar nada.</p>`}
      </div></div>
      <div class="df"><p class="err" id="ferr"></p><button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red">Eliminar tipo</button></div>
    </form>`;
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    const form = $("form", dlg);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const moveTo = form.elements.moveTo?.value || "";
      if (t.productCount && !moveTo) return ($("[data-err=moveTo]", dlg).textContent = "Elige qué hacer con sus productos.");
      try {
        await AdminApi.del(`product-types/${t.id}${moveTo ? `?moveTo=${encodeURIComponent(moveTo)}` : ""}`);
        toast("Tipo eliminado");
        dlg.close();
        refresh();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
      }
    };
    dlg.showModal();
  }

  draw();
};
