// ============================================================
// CRUD.JS — Página genérica del panel: tabla con búsqueda + ventana
// para crear/editar/eliminar. Cada página solo describe sus columnas y campos.
//
// crudPage({
//   title, path,                 // "Productos", "products" → POST /api/products, PUT /api/products/{id}…
//   load,                        // () => Promise<filas> (normalmente AdminApi.get("admin/…"))
//   columns: [{ label, html: (row) => "…" }],
//   fields:  [{ name, label, type, options, full, hint }],  // type: text|textarea|number|checkbox|select|multi|file|datalist
//   toForm:  (row) => valores,   // fila → valores del formulario (opcional)
//   toPayload: (valores) => {},  // valores → JSON para la API (opcional)
//   multipartCreate: true,       // al crear se envía como formulario (trae archivo)
//   perms: { create, update, delete },
//   extra: (row, el, refresh) => {} // sección adicional al editar (fotos, logo…)
//   search: (row) => "texto donde buscar"
// })
// ============================================================
async function crudPage(cfg) {
  const user = await requireUser();
  const can = (k) => user.can(cfg.perms?.[k]);
  let rows = [];
  let term = "";

  $("#main").innerHTML = `
    <div class="bar"><h1>${esc(cfg.title)}</h1>
      <input type="search" id="q" placeholder="Buscar…">
      ${can("create") ? `<button class="btn red" id="new">+ Agregar</button>` : ""}
    </div>
    <div class="card"><table><thead><tr>${cfg.columns.map((c) => `<th class="${c.cls || ""}">${c.label}</th>`).join("")}<th></th></tr></thead><tbody id="rows"></tbody></table></div>
    <p class="mu" id="count"></p>
    <dialog id="dlg"></dialog>`;

  const draw = () => {
    const list = term ? rows.filter((r) => (cfg.search ? cfg.search(r) : JSON.stringify(r)).toLowerCase().includes(term)) : rows;
    $("#rows").innerHTML = list.length
      ? list
          .map(
            (r) => `<tr>${cfg.columns.map((c) => `<td class="${c.cls || ""}">${c.html(r)}</td>`).join("")}
            <td><div class="acts">
              ${can("update") ? `<button class="btn ln sm" data-edit="${r.id}">Editar</button>` : ""}
              ${can("delete") ? `<button class="btn ln sm" data-del="${r.id}">Eliminar</button>` : ""}
            </div></td></tr>`,
          )
          .join("")
      : `<tr><td colspan="${cfg.columns.length + 1}" class="empty">Sin resultados.</td></tr>`;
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
    const edit = e.target.dataset.edit,
      del = e.target.dataset.del;
    if (edit) openForm(rows.find((r) => r.id == edit));
    if (del && confirm("¿Eliminar este registro? No se puede deshacer.")) {
      try {
        await AdminApi.del(`${cfg.path}/${del}`);
        toast("Eliminado");
        refresh();
      } catch (err) {
        toast(err.message, true);
      }
    }
  };

  // ---------- Formulario ----------
  const options = (f) => (typeof f.options === "function" ? f.options() : f.options || []);
  const fieldHTML = (f, v) => {
    const req = f.required ? " required" : "";
    const wrap = (inner, cls = "") =>
      `<label class="${cls}${f.full ? " full" : ""}">${inner}${f.hint ? `<span class="mu">${f.hint}</span>` : ""}<span class="ferr" data-err="${f.name}"></span></label>`;
    switch (f.type) {
      case "checkbox":
        return wrap(`<span><input type="checkbox" name="${f.name}"${v ? " checked" : ""}> ${f.label}</span>`, "chk");
      case "textarea":
        return wrap(`${f.label}<textarea name="${f.name}"${req}>${esc(v)}</textarea>`);
      case "select":
        return wrap(
          `${f.label}<select name="${f.name}">${options(f)
            .map((o) => `<option value="${esc(o.value)}"${String(o.value) === String(v ?? "") ? " selected" : ""}>${esc(o.label)}</option>`)
            .join("")}</select>`,
        );
      case "multi":
        return wrap(
          `${f.label}<div class="multi">${options(f)
            .map((o) => `<label><input type="checkbox" name="${f.name}" value="${o.value}"${(v || []).includes(o.value) ? " checked" : ""}> ${esc(o.label)}</label>`)
            .join("")}</div>`,
        );
      case "datalist":
        return wrap(
          `${f.label}<input name="${f.name}" value="${esc(v)}" list="dl-${f.name}"><datalist id="dl-${f.name}">${options(f)
            .map((o) => `<option value="${esc(o.label)}">`)
            .join("")}</datalist>`,
        );
      case "file":
        return wrap(`${f.label}<input type="file" name="${f.name}" accept="image/jpeg,image/png,image/webp"${req}>`);
      default:
        return wrap(`${f.label}<input type="${f.type || "text"}" name="${f.name}" value="${esc(v)}"${f.type === "number" ? ' step="any" min="0"' : ""}${req}>`);
    }
  };
  const readForm = (form, fields) => {
    const out = {};
    fields.forEach((f) => {
      if (f.type === "checkbox") out[f.name] = form.elements[f.name].checked;
      else if (f.type === "multi") out[f.name] = [...form.querySelectorAll(`[name="${f.name}"]:checked`)].map((x) => +x.value);
      else if (f.type === "file") out[f.name] = form.elements[f.name].files[0] || null;
      else out[f.name] = form.elements[f.name].value;
    });
    return out;
  };

  function openForm(row) {
    const isNew = !row;
    const fields = cfg.fields.filter((f) => !(f.type === "file" && !isNew));
    const values = row ? (cfg.toForm ? cfg.toForm(row) : row) : cfg.defaults || {};
    const dlg = $("#dlg");
    dlg.innerHTML = `<form method="dialog" novalidate>
        <h2>${isNew ? "Agregar" : "Editar"} · ${esc(cfg.singular || cfg.title)}</h2>
        ${fields.map((f) => fieldHTML(f, values[f.name])).join("")}
        <div class="full" id="extra"></div>
        <p class="err" id="ferr"></p>
        <div class="foot"><button type="button" class="btn ln" id="cancel">Cerrar</button><button class="btn red" id="save">Guardar</button></div>
      </form>`;
    const form = $("form", dlg);
    $("#cancel", dlg).onclick = () => dlg.close();
    if (!isNew && cfg.extra) cfg.extra(row, $("#extra", dlg), refresh);
    else if (isNew && cfg.extra) $("#extra", dlg).innerHTML = `<p class="mu">Guarda primero para poder agregar imágenes.</p>`;

    form.onsubmit = async (e) => {
      e.preventDefault();
      dlg.querySelectorAll("[data-err]").forEach((x) => (x.textContent = ""));
      $("#ferr", dlg).textContent = "";
      const vals = readForm(form, fields);
      let body = cfg.toPayload ? cfg.toPayload(vals) : vals;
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
        if (isNew && cfg.extra) openForm(rows.find((r) => r.id === saved.id) || saved);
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

// Galería de imágenes reutilizable (fotos de producto, imágenes de banner…)
// items: [{ id, url }] · onUpload(file) · onDelete(id) · onMain(id) opcional
function imageManager(el, { title, items, onUpload, onDelete, onMain }) {
  el.innerHTML = `<h3>${title}</h3>
    <div class="gallery">${items
      .map(
        (it, k) => `<figure class="${k === 0 && onMain ? "main" : ""}"><img src="${SITE + esc(it.url)}" alt="">
          <figcaption>${onMain && k ? `<button type="button" class="btn ln" data-main="${it.id}">Principal</button>` : ""}${onDelete ? `<button type="button" class="btn ln" data-rm="${it.id}">Quitar</button>` : ""}</figcaption></figure>`,
      )
      .join("") || '<p class="mu">Sin imágenes.</p>'}</div>
    <p><label class="btn ln sm">Subir imagen <input type="file" accept="image/jpeg,image/png,image/webp" hidden></label> <span class="mu">JPG, PNG o WEBP · máx. 5 MB</span></p>`;
  const run = async (fn) => {
    try {
      await fn();
      toast("Listo");
    } catch (err) {
      toast(err.message, true);
    }
  };
  $("input[type=file]", el).onchange = (e) => e.target.files[0] && run(() => onUpload(e.target.files[0]));
  el.onclick = (e) => {
    if (e.target.dataset.rm && confirm("¿Quitar esta imagen?")) run(() => onDelete(+e.target.dataset.rm));
    if (e.target.dataset.main) run(() => onMain(+e.target.dataset.main));
  };
}
const fileForm = (file, extra = {}) => {
  const fd = new FormData();
  fd.append("image", file);
  Object.entries(extra).forEach(([k, v]) => fd.append(k, v));
  return fd;
};
