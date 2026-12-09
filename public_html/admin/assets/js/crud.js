// ============================================================
// CRUD.JS — Página sencilla de listado + editor lateral (marcas, clientes).
// Cada página solo describe sus columnas y campos:
//
// crudPage({
//   title, subtitle, singular, path,   // path "brands" → POST /api/brands, PUT /api/brands/{id}…
//   load,                              // () => Promise<filas>
//   columns: [{ label, html: (row) => "…", cls }],
//   fields:  [{ name, label, type, options, full, hint, required }],  // text|textarea|number|switch|select|file
//   toPayload, multipartCreate, defaults,
//   perms: { create, update, delete },
//   extra: (row, el, refresh) => {}    // sección adicional al editar (logo…)
//   search: (row) => "texto donde buscar"
// })
// ============================================================
async function crudPage(cfg) {
  const user = await requireUser();
  const can = (k) => user.can(cfg.perms?.[k]);
  let rows = [];
  let term = "";

  $("#main").innerHTML = `
    <div class="sticky">
      <div class="ph"><div class="tt"><h1>${esc(cfg.title)}</h1>${cfg.subtitle ? `<p>${esc(cfg.subtitle)}</p>` : ""}</div>
        ${can("create") ? `<button class="btn red" id="new">${icon("plus")} Agregar</button>` : ""}</div>
      <div class="card filters-card"><div class="filters"><div class="search">${icon("search")}<input type="search" id="q" placeholder="Buscar…"></div></div></div>
    </div>
    <div class="card">
      <table class="rtable"><thead><tr>${cfg.columns.map((c) => `<th class="${c.cls || ""}">${c.label}</th>`).join("")}<th></th></tr></thead><tbody id="rows"><tr><td colspan="9" class="loading">Cargando…</td></tr></tbody></table>
      <div class="tbl-foot"><span class="mu" id="count"></span></div>
    </div>
    <dialog class="drawer" id="dlg"></dialog>`;

  const draw = () => {
    const list = term ? rows.filter((r) => (cfg.search ? cfg.search(r) : JSON.stringify(r)).toLowerCase().includes(term)) : rows;
    $("#rows").innerHTML = list.length
      ? list
          .map(
            (r) => `<tr>${cfg.columns.map((c) => `<td class="${c.cls || ""}">${c.html(r)}</td>`).join("")}
            <td class="cell-acts"><div class="acts">
              ${can("update") ? `<button class="btn ghost ic" data-edit="${r.id}" title="Editar">${icon("edit")}</button>` : ""}
              ${can("delete") ? `<button class="btn ghost ic" data-del="${r.id}" title="Eliminar">${icon("trash")}</button>` : ""}
            </div></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="${cfg.columns.length + 1}" class="empty"><b>Sin resultados</b>Prueba con otra búsqueda.</td></tr>`;
    $("#count").textContent = `${list.length} de ${rows.length}`;
  };
  const refresh = async () => {
    rows = await cfg.load();
    draw();
  };

  $("#q").oninput = (e) => {
    term = e.target.value.trim().toLowerCase();
    draw();
  };
  if ($("#new")) $("#new").onclick = () => openForm(null);
  $("#rows").onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.edit) openForm(rows.find((r) => r.id == b.dataset.edit));
    if (b.dataset.del && (await confirmBox("¿Eliminar?", "Esta acción no se puede deshacer."))) {
      await run(() => AdminApi.del(`${cfg.path}/${b.dataset.del}`), "Eliminado").catch(() => {});
      refresh();
    }
  };

  // ---------- Formulario ----------
  const options = (f) => (typeof f.options === "function" ? f.options() : f.options || []);
  const fieldHTML = (f, v) => {
    const req = f.required ? " required" : "";
    const err = `<span class="ferr" data-err="${f.name}"></span>`;
    const hint = f.hint ? `<span class="hint">${f.hint}</span>` : "";
    if (f.type === "switch") return `<label class="sw"><input type="checkbox" name="${f.name}"${v ? " checked" : ""}> ${f.label}</label>`;
    let input;
    if (f.type === "textarea") input = `<textarea name="${f.name}"${req}>${esc(v)}</textarea>`;
    else if (f.type === "select")
      input = `<select name="${f.name}">${options(f)
        .map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(v ?? "") ? " selected" : ""}>${esc(o.label)}</option>`)
        .join("")}</select>`;
    else if (f.type === "file") input = `<input type="file" name="${f.name}" accept="${IMAGE_ACCEPT}"${req}>`;
    else input = `<input type="${f.type || "text"}" name="${f.name}" value="${esc(v)}"${f.type === "number" ? ' step="any" min="0"' : ""}${req}>`;
    return `<label class="f">${f.label}${input}${hint}${err}</label>`;
  };
  const readForm = (form, fields) => {
    const out = {};
    fields.forEach((f) => {
      const el = form.elements[f.name];
      out[f.name] = f.type === "switch" ? el.checked : f.type === "file" ? el.files[0] || null : el.value;
    });
    return out;
  };

  function openForm(row) {
    const isNew = !row;
    const fields = cfg.fields.filter((f) => !(f.type === "file" && !isNew));
    const values = row ? (cfg.toForm ? cfg.toForm(row) : row) : cfg.defaults || {};
    const dlg = $("#dlg");
    const half = (f) => !f.full && f.type !== "switch" && f.type !== "textarea";
    dlg.innerHTML = `<form class="stack" style="display:contents" novalidate>
        <div class="dh"><h2>${isNew ? "Agregar" : "Editar"} ${esc((cfg.singular || cfg.title).toLowerCase())}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
        <div class="db">
          <div class="sec"><div class="row2">${fields.filter(half).map((f) => fieldHTML(f, values[f.name])).join("")}</div>
          ${fields.filter((f) => !half(f)).map((f) => fieldHTML(f, values[f.name])).join("")}</div>
          <div class="sec" id="extra"${cfg.extra ? "" : " hidden"}></div>
        </div>
        <div class="df"><p class="err" id="ferr"></p><button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red" id="save">Guardar</button></div>
      </form>`;
    const form = $("form", dlg);
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    // Al crear: si el formulario ya pide la imagen (campo "file"), la sección extra no hace falta
    const hasFile = fields.some((f) => f.type === "file");
    if (cfg.extra && isNew && !cfg.extraOnCreate && hasFile) $("#extra", dlg).hidden = true;
    else if (cfg.extra) isNew && !cfg.extraOnCreate ? ($("#extra", dlg).innerHTML = `<p class="hint">Guarda primero para poder agregar imágenes.</p>`) : cfg.extra(row, $("#extra", dlg), refresh);

    form.onsubmit = async (e) => {
      e.preventDefault();
      $$("[data-err]", dlg).forEach((x) => (x.textContent = ""));
      $("#ferr", dlg).textContent = "";
      // La imagen se revisa antes de enviarla (tipo, extensión y peso); el servidor lo vuelve a revisar
      const prepared = {};
      for (const f of fields.filter((x) => x.type === "file")) {
        let file = form.elements[f.name].files[0];
        let problem = null;
        try {
          file = await prepareImage(file); // fotos del celular: nombre, formato y peso
        } catch (err) {
          problem = err.message;
        }
        problem ||= file && imageProblem(file);
        if (problem) {
          dlg.querySelector(`[data-err="${f.name}"]`).textContent = problem;
          return;
        }
        prepared[f.name] = file || null;
      }
      const raw = { ...readForm(form, fields), ...prepared };
      let body = cfg.toPayload ? cfg.toPayload(raw) : raw;
      if (isNew && cfg.multipartCreate) {
        const fd = new FormData();
        Object.entries(body).forEach(([k, v]) => v !== null && v !== undefined && fd.append(k, typeof v === "boolean" ? (v ? "1" : "0") : v));
        body = fd;
      }
      $("#save", dlg).disabled = true;
      try {
        const saved = isNew ? await AdminApi.post(cfg.path, body) : await AdminApi.put(`${cfg.path}/${row.id}`, body);
        toast("Guardado");
        await refresh();
        if (isNew && cfg.extra && !cfg.extraOnCreate && !hasFile) openForm(rows.find((r) => r.id === saved.id) || saved);
        else dlg.close();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const el = dlg.querySelector(`[data-err="${k}"]`);
          if (el) el.textContent = m;
        });
      } finally {
        $("#save", dlg).disabled = false;
      }
    };
    dlg.showModal();
  }

  await refresh();
  return { refresh, user };
}

// Galería de imágenes reutilizable (fotos de producto, logo, imágenes de banner…)
// items: [{ id, url }] · onUpload(file) · onDelete(id) opcional · onMain(id) opcional
function imageManager(el, { title, hint, items, onUpload, onDelete, onMain, single }) {
  el.innerHTML = `<h3>${icon("image")} ${title}</h3>${hint ? `<p class="hint" style="margin:-6px 0 0">${hint}</p>` : ""}
    <div class="gallery">${items
      .map(
        (it, k) => `<figure class="${k === 0 && onMain ? "main" : ""}"><img src="${esc(img(it.url))}" alt="">
          ${k === 0 && onMain ? '<span class="tag">Principal</span>' : ""}
          <div class="ov">${onMain && k ? `<button type="button" data-main="${it.id}">Principal</button>` : ""}${onDelete ? `<button type="button" data-rm="${it.id}">Quitar</button>` : ""}</div></figure>`,
      )
      .join("")}${single && items.length ? "" : ""}<div class="drop">${icon("camera")}<span>${single && items.length ? "Cambiar" : "Subir imagen"}</span><small>JPG, PNG o WEBP · 5 MB</small></div></div>`;
  const busy = (on) => (el.style.opacity = on ? ".55" : "");
  const act = async (fn) => {
    busy(true);
    await run(fn).catch(() => {});
    busy(false);
  };
  dropZone($(".drop", el), (file) => act(() => onUpload(file)));
  $(".gallery", el).onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.rm && (await confirmBox("¿Quitar imagen?", "La imagen se borrará de este registro.", "Quitar"))) act(() => onDelete(+b.dataset.rm));
    if (b.dataset.main) act(() => onMain(+b.dataset.main));
  };
}
