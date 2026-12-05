// ============================================================
// Panel · Portada (carrusel): lista con vista previa, orden, mostrar/ocultar
// y editor con vista previa en vivo (texto, imágenes y diseño).
// ============================================================
(async () => {
  await requireUser();
  let slides = [], categories = [], events = [];
  const TYPES = { products: "Productos", video: "Video", event: "Evento" };
  const LAYOUTS = { "text-left": "Texto a la izquierda", "text-right": "Texto a la derecha", "text-center": "Texto centrado" };
  const DESKTOP = 1440, MOBILE = 390;

  const load = async () => {
    [slides, categories, events] = await Promise.all([AdminApi.get("admin/hero-slides"), AdminApi.get("admin/categories"), AdminApi.get("events")]);
  };
  // "APP" = la categoría que agrupa subcategorías (así la identifica la tienda)
  const ctaKey = (id) => {
    const c = categories.find((x) => x.id == id);
    return !c ? null : categories.some((h) => h.parentId === c.id) ? "APP" : c.name;
  };
  const payloadOf = (s, over = {}) => ({
    type: s.type, eyebrow: s.eyebrow, title: s.title, titleHighlight: s.titleHighlight, body: s.body,
    videoUrl: s.videoUrl, ctaLabel: s.ctaLabel, ctaUrl: s.ctaUrl, ctaCategoryId: s.ctaCategoryId,
    showWhatsappButton: s.showWhatsappButton, theme: s.theme, layout: s.layout, titleSize: s.titleSize,
    backgroundColor: s.backgroundColor, accentColor: s.accentColor, textColor: s.textColor,
    backgroundDim: s.backgroundDim, backgroundBlur: s.backgroundBlur, eventId: s.eventId,
    sortOrder: s.sortOrder, isActive: s.isActive, ...over,
  });

  // Carga la vista previa en un iframe escalado para caber en el espacio disponible
  function mountPreview(box, slide, width, maxWidth, maxHeight = Infinity) {
    box.innerHTML = `<iframe src="hero-preview.html" title="Vista previa" tabindex="-1"></iframe>`;
    const fr = $("iframe", box);
    fr.style.width = width + "px";
    fr.style.height = (width > 600 ? 900 : 844) + "px";
    const paint = (s) => {
      const w = fr.contentWindow;
      if (!w || !w.previewReady) return;
      const h = w.show({ ...s, ctaKey: ctaKey(s.ctaCategoryId) }, events);
      const scale = Math.min(1, maxWidth / width, maxHeight / h);
      fr.style.transform = `scale(${scale})`;
      box.style.width = width * scale + "px";
      box.style.height = h * scale + "px";
    };
    fr.onload = () => paint(slide);
    return paint;
  }

  // ---------- Lista ----------
  function renderList() {
    $("#main").innerHTML = `
      <div class="ph"><div class="tt"><h1>Portada</h1><p>Banners del carrusel principal. Se muestran en este orden; usa las flechas para cambiarlo.</p></div>
        <a class="btn ln" href="../" target="_blank">${icon("ext")} Ver tienda</a>
        <button class="btn red" id="new">${icon("plus")} Agregar banner</button></div>
      <div class="slides-list">${slides
        .map(
          (s, k) => `<div class="card scard${s.isActive ? "" : " off"}" data-id="${s.id}">
          <div class="mini" data-mini="${s.id}"></div>
          <div class="meta"><span class="mu">Banner ${k + 1}</span><b>${esc(s.title.replace(/\n/g, " "))} ${esc(s.titleHighlight || "")}</b>
            <div class="pills"><span class="pill">${TYPES[s.type]}</span><span class="pill">${LAYOUTS[s.layout]}</span>${badge(s.isActive)}</div></div>
          <div class="side-acts">
            <div class="ord"><button class="btn ln ic" data-move="-1" title="Subir"${k ? "" : " disabled"}>${icon("up")}</button><button class="btn ln ic" data-move="1" title="Bajar"${k < slides.length - 1 ? "" : " disabled"}>${icon("down")}</button>
              <button class="btn ln ic" data-vis title="${s.isActive ? "Ocultar" : "Mostrar"}">${icon(s.isActive ? "eyeOff" : "eye")}</button></div>
            <button class="btn" data-edit>${icon("edit")} Editar</button>
            <button class="btn ghost sm" data-del>${icon("trash")} Eliminar</button>
          </div></div>`,
        )
        .join("") || `<div class="card empty"><b>Sin banners</b>Agrega el primero.</div>`}</div>
      <dialog class="drawer wide" id="dlg"></dialog>`;
    slides.forEach((s) => {
      const box = $(`[data-mini="${s.id}"]`);
      mountPreview(box, s, DESKTOP, box.parentElement.querySelector(".mini").clientWidth || 300);
    });
    $("#new").onclick = () => openEditor(null);
    $(".slides-list").onclick = async (e) => {
      const card = e.target.closest("[data-id]"),
        b = e.target.closest("button");
      if (!card || !b) return;
      const s = slides.find((x) => x.id == card.dataset.id);
      if (b.dataset.edit !== undefined) openEditor(s);
      if (b.dataset.vis !== undefined) {
        await run(() => AdminApi.put(`hero-slides/${s.id}`, payloadOf(s, { isActive: !s.isActive })), s.isActive ? "Banner oculto" : "Banner visible").catch(() => {});
        await refresh();
      }
      if (b.dataset.move) {
        const ids = slides.map((x) => x.id),
          i = ids.indexOf(s.id),
          j = i + +b.dataset.move;
        [ids[i], ids[j]] = [ids[j], ids[i]];
        slides = await run(() => AdminApi.put("hero-slides/order", { ids }), "Orden actualizado").catch(() => slides);
        renderList();
      }
      if (b.dataset.del !== undefined && (await confirmBox("¿Eliminar este banner?", "Desaparecerá del carrusel de la portada."))) {
        await run(() => AdminApi.del(`hero-slides/${s.id}`), "Banner eliminado").catch(() => {});
        await refresh();
      }
    };
  }
  const refresh = async () => {
    await load();
    renderList();
  };

  // ---------- Editor ----------
  const colorField = (name, label, value, fallback) => `<div class="color">${label}<div class="cw">
      <input type="checkbox" data-use="${name}"${value ? " checked" : ""} title="Usar color propio">
      <input type="color" name="${name}" value="${value || fallback}"${value ? "" : " disabled"}><span>${value ? "Propio" : "Del tema"}</span></div></div>`;

  function openEditor(slide) {
    let cur = slide
      ? { ...slide }
      : { id: null, type: "products", eyebrow: "", title: "Nuevo banner", titleHighlight: "", body: "", ctaLabel: "Ver productos", ctaUrl: "#tienda", ctaCategoryId: null,
          showWhatsappButton: false, theme: "default", layout: "text-left", titleSize: "lg", backgroundColor: null, accentColor: null, textColor: null,
          backgroundDim: 65, backgroundBlur: true, videoUrl: null, eventId: null, sortOrder: slides.length, isActive: true, images: [], backgroundUrl: null };
    let device = DESKTOP;
    const dlg = $("#dlg");
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${slide ? "Editar banner" : "Nuevo banner"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="editor">
        <div class="form">
          <div class="sec"><h3>Tipo de banner</h3>
            <div class="seg">${Object.entries(TYPES).map(([v, l]) => `<label><input type="radio" name="type" value="${v}"${cur.type === v ? " checked" : ""}><span>${l}</span></label>`).join("")}</div>
          </div>
          <div class="sec"><h3>${icon("edit")} Texto</h3>
            <label class="f">Texto pequeño (arriba)<input name="eyebrow" value="${esc(cur.eyebrow)}" placeholder="Ej. Nishman · Level 3 · 4x4"></label>
            <label class="f">Título<textarea name="title" rows="2" style="min-height:64px">${esc(cur.title)}</textarea><span class="hint">Cada renglón es una línea del título.</span><span class="ferr" data-err="title"></span></label>
            <label class="f">Parte resaltada del título<input name="titleHighlight" value="${esc(cur.titleHighlight)}" placeholder="Se muestra en otro color"></label>
            <label class="f">Texto<textarea name="body" rows="3" style="min-height:74px">${esc(cur.body)}</textarea></label>
          </div>
          <div class="sec"><h3>Botón</h3>
            <div class="row2">
              <label class="f">Texto del botón<input name="ctaLabel" value="${esc(cur.ctaLabel)}"></label>
              <label class="f">Lleva a<select name="ctaUrl"><option value="#tienda"${cur.ctaUrl === "#tienda" ? " selected" : ""}>Tienda</option><option value="#eventos"${cur.ctaUrl === "#eventos" ? " selected" : ""}>Sección de eventos</option><option value=""${!cur.ctaUrl ? " selected" : ""}>Sin botón</option></select></label>
            </div>
            <label class="f" id="catf">Categoría que abre<select name="ctaCategoryId"><option value="">Todos los productos</option>${categories.map((c) => `<option value="${c.id}"${cur.ctaCategoryId === c.id ? " selected" : ""}>${c.parentId ? "— " : ""}${esc(c.name)}</option>`).join("")}</select></label>
            <label class="sw"><input type="checkbox" name="showWhatsappButton"${cur.showWhatsappButton ? " checked" : ""}> Agregar botón “Escríbenos” (WhatsApp)</label>
          </div>
          <div class="sec"><h3>${icon("image")} Imágenes</h3>
            <div id="bg"></div>
            <div id="pimgs"></div>
            <label class="f" id="videof">Ruta del video<input name="videoUrl" value="${esc(cur.videoUrl || "")}" placeholder="uploads/hero/hero.mp4"><span class="ferr" data-err="videoUrl"></span></label>
            <label class="f" id="eventf">Evento<select name="eventId"><option value="">Elige…</option>${events.map((e) => `<option value="${e.id}"${cur.eventId === e.id ? " selected" : ""}>${esc(e.title)}</option>`).join("")}</select><span class="hint">El cartel del evento se muestra a un lado.</span><span class="ferr" data-err="eventId"></span></label>
          </div>
          <div class="sec"><h3>Diseño</h3>
            <div class="layouts">${Object.entries(LAYOUTS).map(([v, l]) => `<label><input type="radio" name="layout" value="${v}"${cur.layout === v ? " checked" : ""}><div class="lo${v === "text-center" ? " c" : ""}"><i>${v === "text-right" ? "<b></b><b class='t'></b>" : v === "text-center" ? "<b class='t'></b>" : "<b class='t'></b><b></b>"}</i>${l.replace("Texto ", "")}</div></label>`).join("")}</div>
            <div class="row2">
              <label class="f">Tamaño del título<div class="seg">${[["lg", "Grande"], ["md", "Mediano"], ["sm", "Chico"]].map(([v, l]) => `<label><input type="radio" name="titleSize" value="${v}"${cur.titleSize === v ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></label>
              <label class="f">Tema<div class="seg">${[["default", "Oscuro"], ["red", "Rojo"]].map(([v, l]) => `<label><input type="radio" name="theme" value="${v}"${cur.theme === v ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></label>
            </div>
            <div class="colors">${colorField("backgroundColor", "Fondo", cur.backgroundColor, "#111111")}${colorField("accentColor", "Acento", cur.accentColor, "#d01f2a")}${colorField("textColor", "Texto", cur.textColor, "#ffffff")}</div>
            <label class="f">Oscurecer imagen de fondo: <span id="dimv">${cur.backgroundDim}%</span><input type="range" name="backgroundDim" min="0" max="95" step="5" value="${cur.backgroundDim}"></label>
            <label class="sw"><input type="checkbox" name="backgroundBlur"${cur.backgroundBlur ? " checked" : ""}> Desenfocar imagen de fondo</label>
          </div>
          <div class="sec"><label class="sw"><input type="checkbox" name="isActive"${cur.isActive ? " checked" : ""}> Visible en la portada</label></div>
        </div>
        <div class="prev">
          <div class="bar">${icon("eye")} Vista previa en vivo<div class="seg"><label><input type="radio" name="dev" value="d" checked><span>${icon("monitor")}</span></label><label><input type="radio" name="dev" value="m"><span>${icon("phone")}</span></label></div></div>
          <div class="stage"><div class="frame" id="frame"></div></div>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p>
        ${slide ? `<button type="button" class="btn danger" id="del">${icon("trash")}</button>` : ""}
        <button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red" id="save">${slide ? "Guardar cambios" : "Crear banner"}</button></div>
    </form>`;
    const form = $("form", dlg),
      el = form.elements;

    // Lee el formulario → banner (lo que se guarda y lo que se ve en la vista previa)
    const read = () => {
      const color = (n) => ($(`[data-use="${n}"]`, dlg).checked ? el[n].value : null);
      return {
        ...cur,
        type: el.type.value, eyebrow: el.eyebrow.value, title: el.title.value, titleHighlight: el.titleHighlight.value, body: el.body.value,
        ctaLabel: el.ctaLabel.value, ctaUrl: el.ctaUrl.value || null, ctaCategoryId: numOrNull(el.ctaCategoryId.value),
        showWhatsappButton: el.showWhatsappButton.checked, videoUrl: el.videoUrl.value.trim() || null, eventId: numOrNull(el.eventId.value),
        layout: el.layout.value, titleSize: el.titleSize.value, theme: el.theme.value,
        backgroundColor: color("backgroundColor"), accentColor: color("accentColor"), textColor: color("textColor"),
        backgroundDim: +el.backgroundDim.value, backgroundBlur: el.backgroundBlur.checked, isActive: el.isActive.checked,
      };
    };
    // Muestra solo los campos que aplican al tipo de banner
    const sync = () => {
      const t = el.type.value;
      $("#videof", dlg).hidden = t !== "video";
      $("#eventf", dlg).hidden = t !== "event";
      $("#pimgs", dlg).hidden = t !== "products";
      $("#catf", dlg).hidden = el.ctaUrl.value !== "#tienda";
      $("#dimv", dlg).textContent = el.backgroundDim.value + "%";
      $$("[data-use]", dlg).forEach((c) => {
        el[c.dataset.use].disabled = !c.checked;
        c.parentElement.querySelector("span").textContent = c.checked ? "Propio" : "Del tema";
      });
    };
    let paint = () => {};
    const mount = () => {
      const stage = $(".stage", dlg);
      paint = mountPreview($("#frame", dlg), read(), device, stage.clientWidth - 40, stage.clientHeight - 40);
    };
    let tm;
    form.addEventListener("input", (e) => {
      if (e.target.name === "dev") return;
      sync();
      clearTimeout(tm);
      tm = setTimeout(() => paint(read()), 120);
    });
    form.addEventListener("change", (e) => {
      if (e.target.name === "dev") {
        device = e.target.value === "m" ? MOBILE : DESKTOP;
        mount();
      } else {
        sync();
        paint(read());
      }
    });

    // Crea el banner si aún no existe (para poder subirle imágenes)
    const ensureSaved = async () => {
      if (cur.id) return;
      const saved = await AdminApi.post("hero-slides", payloadOf(read()));
      cur = { ...read(), ...saved };
      $(".dh h2", dlg).textContent = "Editar banner";
      $("#save", dlg).textContent = "Guardar cambios";
      toast("Banner creado");
    };
    const media = () => {
      imageManager($("#bg", dlg), {
        title: "Imagen de fondo",
        hint: "Se ve detrás del texto (oscurecida y desenfocada según el diseño).",
        single: true,
        items: cur.backgroundUrl ? [{ id: 0, url: cur.backgroundUrl }] : [],
        onUpload: async (file) => {
          await ensureSaved();
          cur = { ...read(), ...(await AdminApi.post(`hero-slides/${cur.id}/background`, fileForm(file))) };
          media();
          paint(read());
        },
        onDelete: async () => {
          cur = { ...read(), ...(await AdminApi.del(`hero-slides/${cur.id}/background`)) };
          media();
          paint(read());
        },
      });
      imageManager($("#pimgs", dlg), {
        title: "Imágenes de productos",
        hint: "Se acomodan en abanico a un lado del texto. Lo ideal son 3, con fondo blanco o transparente.",
        items: cur.images,
        onUpload: async (file) => {
          await ensureSaved();
          cur = { ...read(), ...(await AdminApi.post(`hero-slides/${cur.id}/images`, fileForm(file, { alt: el.title.value.replace(/\n/g, " ") }))) };
          media();
          paint(read());
        },
        onDelete: async (id) => {
          cur = { ...read(), ...(await AdminApi.del(`hero-slides/${cur.id}/images/${id}`)) };
          media();
          paint(read());
        },
      });
      $$("h3", $("#bg", dlg)).concat($$("h3", $("#pimgs", dlg))).forEach((h) => (h.style.fontSize = "13px"));
    };

    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    if ($("#del", dlg))
      $("#del", dlg).onclick = async () => {
        if (await confirmBox("¿Eliminar este banner?", "Desaparecerá del carrusel de la portada.")) {
          await run(() => AdminApi.del(`hero-slides/${cur.id}`), "Banner eliminado").catch(() => {});
          dlg.close();
        }
      };
    form.onsubmit = async (e) => {
      e.preventDefault();
      $$("[data-err]", dlg).forEach((x) => (x.textContent = ""));
      $("#ferr", dlg).textContent = "";
      try {
        cur.id ? await AdminApi.put(`hero-slides/${cur.id}`, payloadOf(read())) : await AdminApi.post("hero-slides", payloadOf(read()));
        toast("Banner guardado");
        dlg.close();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = dlg.querySelector(`[data-err="${k}"]`);
          if (x) x.textContent = m;
        });
      }
    };
    dlg.onclose = refresh;
    sync();
    media();
    dlg.showModal();
    requestAnimationFrame(mount);
    addEventListener("resize", () => dlg.open && mount());
  }

  await refresh();
})().catch((e) => toast(e.message, true));
