// ============================================================
// Panel · Portada (carrusel): lista con vista previa, orden, mostrar/ocultar
// y CONSTRUCTOR de banners: plantillas, contenido, fondo, estilo e imágenes,
// con vista previa en vivo (usa el mismo hero.js y styles.css de la tienda).
// ============================================================
Pages.hero = async () => {
  await requireUser();
  let slides = [], categories = [], events = [];
  const TYPES = { products: "Productos", video: "Video", event: "Evento" };
  const LAYOUTS = { "text-left": "Texto a la izquierda", "text-right": "Texto a la derecha", "text-center": "Texto centrado" };
  const DESKTOP = 1440, MOBILE = 390;

  // Opciones del constructor (iguales a HERO_DESIGN de assets/js/hero.js y a app/models/HeroDesign.php)
  const DESIGN = {
    bgType: "theme", bgColor2: null, bgAngle: 110, overlay: "flat", pattern: "none",
    valign: "center", textWidth: "normal", order: ["eyebrow", "title", "body", "buttons"],
    titleFont: "condensed", titleCase: "upper", titleScale: 100, highlightStyle: "color", highlightInline: false,
    eyebrowStyle: "pill", textShadow: false,
    buttonStyle: "solid", buttonShape: "square", secondaryLabel: null, secondaryUrl: null,
    badgeText: null, badgeStyle: "circle",
    mediaStyle: "fan", mediaCards: "white", mediaSize: 100, animation: "up",
  };
  const ELEMENT_NAMES = { eyebrow: "Texto pequeño", title: "Título", body: "Texto", buttons: "Botones" };

  // Opciones con nombre para los selectores
  const OPT = {
    bgType: [["theme", "Del tema"], ["solid", "Color sólido"], ["gradient", "Degradado"]],
    overlay: [["flat", "Parejo"], ["side", "Lado del texto"], ["bottom", "Desde abajo"], ["none", "Sin oscurecer"]],
    pattern: [["none", "Ninguna"], ["dots", "Puntos"], ["lines", "Rayas"], ["grid", "Cuadrícula"], ["glow", "Brillo"]],
    valign: [["top", "Arriba"], ["center", "Centro"], ["bottom", "Abajo"]],
    textWidth: [["narrow", "Angosto"], ["normal", "Normal"], ["wide", "Ancho"]],
    titleFont: [["condensed", "Condensada"], ["sans", "Moderna"], ["anton", "Anton"], ["bebas", "Bebas"], ["oswald", "Oswald"], ["playfair", "Elegante"]],
    titleCase: [["upper", "MAYÚSCULAS"], ["normal", "Normal"]],
    titleSize: [["lg", "Grande"], ["md", "Mediano"], ["sm", "Chico"]],
    highlightStyle: [["color", "Color"], ["box", "Recuadro"], ["underline", "Subrayado"], ["outline", "Contorno"]],
    eyebrowStyle: [["pill", "Etiqueta"], ["line", "Línea"], ["plain", "Solo texto"]],
    theme: [["default", "Oscuro"], ["red", "Rojo"]],
    buttonStyle: [["solid", "Negro"], ["accent", "Color acento"], ["outline", "Contorno"], ["white", "Blanco"]],
    buttonShape: [["square", "Recto"], ["round", "Redondeado"], ["pill", "Píldora"]],
    badgeStyle: [["circle", "Círculo"], ["tag", "Etiqueta"], ["ribbon", "Listón"]],
    mediaStyle: [["fan", "Abanico"], ["row", "En fila"], ["grid", "Cuadrícula"], ["single", "Una grande"]],
    mediaCards: [["white", "Tarjeta blanca"], ["none", "Sin fondo"], ["dark", "Tarjeta oscura"]],
    animation: [["up", "Subir"], ["fade", "Aparecer"], ["zoom", "Zoom"], ["left", "Deslizar"], ["none", "Sin animación"]],
  };

  // Plantillas: cambian SOLO el diseño (no los textos, botones ni imágenes)
  const TPL = [
    { name: "Clásico", sw: ["#0b0b0b", "#1d1d1d", "#d01f2a"], set: {} },
    { name: "Rojo intenso", sw: ["#a8141e", "#e8424b", "#111111"], set: { theme: "red" } },
    { name: "Degradado", sw: ["#111111", "#d01f2a", "#ffffff"], set: { design: { bgType: "gradient", bgAngle: 125, pattern: "glow", buttonStyle: "white", buttonShape: "pill", animation: "fade" } } },
    { name: "Póster", sw: ["#0b0b0b", "#0b0b0b", "#d01f2a"], set: { layout: "text-center", design: { titleFont: "anton", titleScale: 120, highlightStyle: "outline", eyebrowStyle: "line", pattern: "grid", textWidth: "wide", animation: "zoom" } } },
    { name: "Oferta", sw: ["#0b0b0b", "#1d1d1d", "#ffd400"], set: { design: { badgeText: "-20%", badgeStyle: "circle", buttonStyle: "accent", highlightStyle: "box", mediaStyle: "single", pattern: "dots", animation: "zoom" } } },
    { name: "Elegante", sw: ["#121212", "#121212", "#c8a45a"], set: { backgroundColor: "#121212", accentColor: "#c8a45a", design: { titleFont: "playfair", titleCase: "normal", eyebrowStyle: "plain", buttonStyle: "outline", buttonShape: "pill", mediaCards: "dark", animation: "fade", titleScale: 90 } } },
    { name: "Minimal claro", sw: ["#f4f4f4", "#f4f4f4", "#111111"], set: { backgroundColor: "#f4f4f4", textColor: "#111111", design: { bgType: "solid", titleFont: "sans", titleCase: "normal", highlightStyle: "underline", eyebrowStyle: "line", buttonShape: "round", mediaCards: "none", titleScale: 85 } } },
    { name: "Neón", sw: ["#07070f", "#141432", "#00e5ff"], set: { backgroundColor: "#07070f", accentColor: "#00e5ff", design: { bgType: "solid", pattern: "glow", titleFont: "bebas", titleScale: 115, highlightStyle: "outline", buttonStyle: "accent", buttonShape: "pill", textShadow: true, mediaCards: "dark" } } },
    { name: "Foto completa", sw: ["#3a3a3a", "#0b0b0b", "#ffffff"], set: { backgroundDim: 75, backgroundBlur: false, design: { overlay: "bottom", valign: "bottom", textShadow: true, animation: "left", mediaStyle: "single", mediaCards: "none" } } },
    { name: "Vitrina", sw: ["#0b0b0b", "#1d1d1d", "#ffffff"], set: { titleSize: "md", design: { mediaStyle: "grid", textWidth: "narrow", pattern: "lines", buttonShape: "round" } } },
    { name: "Dividido", sw: ["#1d1d1d", "#0b0b0b", "#d01f2a"], set: { layout: "text-right", backgroundBlur: false, design: { overlay: "side", mediaStyle: "row", eyebrowStyle: "line", animation: "left" } } },
  ];
  // Valores de diseño que restablece una plantilla antes de aplicar los suyos
  const BASE_LOOK = { theme: "default", layout: "text-left", titleSize: "lg", backgroundColor: null, accentColor: null, textColor: null, backgroundDim: 65, backgroundBlur: true };

  const load = async () => {
    [slides, categories, events] = await Promise.all([AdminApi.get("admin/hero-slides"), AdminApi.get("admin/categories"), AdminApi.get("events")]);
  };
  // "APP" = la categoría que agrupa subcategorías (así la identifica la tienda)
  const ctaKey = (id) => {
    const c = categories.find((x) => x.id == id);
    return !c ? null : categories.some((h) => h.parentId === c.id) ? "APP" : c.name;
  };
  const designOf = (s) => ({ ...DESIGN, ...(s.design || {}) });
  const payloadOf = (s, over = {}) => ({
    type: s.type, eyebrow: s.eyebrow, title: s.title, titleHighlight: s.titleHighlight, body: s.body,
    videoUrl: s.videoUrl, ctaLabel: s.ctaLabel, ctaUrl: s.ctaUrl, ctaCategoryId: s.ctaCategoryId,
    showWhatsappButton: s.showWhatsappButton, theme: s.theme, layout: s.layout, titleSize: s.titleSize,
    backgroundColor: s.backgroundColor, accentColor: s.accentColor, textColor: s.textColor,
    backgroundDim: s.backgroundDim, backgroundBlur: s.backgroundBlur, eventId: s.eventId,
    sortOrder: s.sortOrder, isActive: s.isActive, design: designOf(s), ...over,
  });

  // Carga la vista previa en un iframe escalado para caber en el espacio disponible
  function mountPreview(box, slide, width, maxWidth, maxHeight = Infinity) {
    box.innerHTML = `<iframe src="hero-preview.html?v=3" title="Vista previa" tabindex="-1"></iframe>`;
    const fr = $("iframe", box);
    fr.style.width = width + "px";
    fr.style.height = (width > 600 ? 900 : 844) + "px";
    let last = slide;
    const paint = (s) => {
      last = s;
      const w = fr.contentWindow;
      if (!w || !w.previewReady) return;
      const h = w.show({ ...s, ctaKey: ctaKey(s.ctaCategoryId) }, events);
      const scale = Math.min(1, maxWidth / width, maxHeight / h);
      fr.style.transform = `scale(${scale})`;
      box.style.width = width * scale + "px";
      box.style.height = h * scale + "px";
    };
    fr.onload = () => paint(last);
    return paint;
  }

  // ---------- Lista ----------
  function renderList() {
    $("#main").innerHTML = `
      <div class="sticky"><div class="ph"><div class="tt"><h1>Portada</h1><p>Banners del carrusel principal. Se muestran en este orden; usa las flechas para cambiarlo.</p></div>
        <a class="btn ln" href="../" target="_blank">${icon("ext")} Ver tienda</a>
        <button class="btn red" id="new">${icon("plus")} Crear banner</button></div></div>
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
            <button class="btn ghost sm" data-copy>${icon("plus")} Duplicar</button>
            <button class="btn ghost sm" data-del>${icon("trash")} Eliminar</button>
          </div></div>`,
        )
        .join("") || `<div class="card empty"><b>Sin banners</b>Crea el primero.</div>`}</div>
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
      if (b.dataset.copy !== undefined) openEditor(null, s);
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

  // ---------- Piezas del formulario ----------
  const seg = (name, opts, value) =>
    `<div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${String(value) === v ? " checked" : ""}><span>${l}</span></label>`).join("")}</div>`;
  const field = (label, html, hint = "") => `<div class="f">${label}${html}${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
  const colorField = (name, label, value, fallback) => `<div class="color">${label}<div class="cw">
      <input type="checkbox" data-use="${name}"${value ? " checked" : ""} title="Usar color propio">
      <input type="color" name="${name}" value="${value || fallback}"${value ? "" : " disabled"}><span>${value ? "Propio" : "Del tema"}</span></div></div>`;
  const range = (name, label, value, min, max, step, unit) =>
    `<label class="f">${label}: <span data-out="${name}">${value}${unit}</span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></label>`;
  const tplSwatch = (t) => `<i class="tsw" style="background:linear-gradient(120deg, ${t.sw[0]} 45%, ${t.sw[1]})"><b style="background:${t.sw[2]}"></b><b></b><b class="s"></b></i>`;

  // Campos por tipo (para leer y volver a llenar el formulario)
  const TEXT = ["type", "eyebrow", "title", "titleHighlight", "body", "ctaLabel", "ctaUrl", "layout", "titleSize", "theme"];
  const BOOL = ["showWhatsappButton", "backgroundBlur", "isActive"];
  const COLOR = ["backgroundColor", "accentColor", "textColor"];
  const D_TEXT = ["bgType", "overlay", "pattern", "valign", "textWidth", "titleFont", "titleCase", "highlightStyle", "eyebrowStyle", "buttonStyle", "buttonShape", "secondaryLabel", "secondaryUrl", "badgeText", "badgeStyle", "mediaStyle", "mediaCards", "animation"];
  const D_NUM = ["bgAngle", "titleScale", "mediaSize"];
  const D_BOOL = ["highlightInline", "textShadow"];

  // ---------- Editor (constructor) ----------
  // copyFrom: banner a duplicar (se crea uno nuevo con su contenido y diseño, sin imágenes)
  function openEditor(slide, copyFrom = null) {
    const blank = { id: null, type: "products", eyebrow: "", title: "Nuevo banner", titleHighlight: "", body: "", ctaLabel: "Ver productos", ctaUrl: "#tienda", ctaCategoryId: null,
      showWhatsappButton: false, ...BASE_LOOK, videoUrl: null, eventId: null, sortOrder: slides.length, isActive: true, images: [], backgroundUrl: null, design: { ...DESIGN } };
    let cur = slide ? { ...slide, design: designOf(slide) } : copyFrom ? { ...copyFrom, id: null, images: [], backgroundUrl: null, sortOrder: slides.length, design: designOf(copyFrom) } : blank;
    let device = DESKTOP;
    let tab = "content";
    const dlg = $("#dlg");
    const d = cur.design;
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${slide ? "Editar banner" : "Crear banner"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="editor">
        <div class="form builder">
          <div class="sec tpls"><div class="tpls-h"><h3>Plantillas</h3><button type="button" class="btn ghost sm" id="rnd" title="Combina estilos al azar">🎲 Sorpréndeme</button></div>
            <div class="tpl-gal">${TPL.map((t, i) => `<button type="button" data-tpl="${i}">${tplSwatch(t)}<span>${esc(t.name)}</span></button>`).join("")}</div>
            <p class="hint" style="margin:0">Una plantilla cambia solo el diseño: tus textos, botones e imágenes se quedan.</p></div>
          <div class="btabs" role="tablist">${[["content", "edit", "Contenido"], ["bg", "image", "Fondo"], ["style", "star", "Estilo"], ["media", "layers", "Imágenes"]]
            .map(([k, ic, l]) => `<button type="button" data-tab="${k}" class="${k === tab ? "on" : ""}">${icon(ic)}${l}</button>`).join("")}</div>

          <div class="pane" data-pane="content">
            <div class="sec"><h3>Tipo de banner</h3>${seg("type", Object.entries(TYPES), cur.type)}</div>
            <div class="sec"><h3>Textos</h3>
              <label class="f">Texto pequeño (arriba)<input name="eyebrow" value="${esc(cur.eyebrow)}" placeholder="Ej. Nishman · Level 3 · 4x4"></label>
              <label class="f">Título<textarea name="title" rows="2" style="min-height:64px">${esc(cur.title)}</textarea><span class="hint">Cada renglón es una línea del título.</span><span class="ferr" data-err="title"></span></label>
              <label class="f">Parte resaltada del título<input name="titleHighlight" value="${esc(cur.titleHighlight)}" placeholder="Se muestra en otro color o estilo"></label>
              <label class="f">Texto<textarea name="body" rows="3" style="min-height:74px">${esc(cur.body)}</textarea></label>
            </div>
            <div class="sec"><h3>Orden de los elementos</h3><div class="eorder" id="eorder"></div><span class="hint">Los que no tienen texto no se muestran.</span></div>
            <div class="sec"><h3>Botones</h3>
              <div class="row2">
                <label class="f">Texto del botón principal<input name="ctaLabel" value="${esc(cur.ctaLabel)}"><span class="hint">Vacío = sin botón principal.</span></label>
                <label class="f">Lleva a<select name="ctaUrl"><option value="#tienda"${cur.ctaUrl === "#tienda" ? " selected" : ""}>Tienda</option><option value="#eventos"${cur.ctaUrl === "#eventos" ? " selected" : ""}>Sección de eventos</option><option value=""${!cur.ctaUrl ? " selected" : ""}>Sin botón</option></select><span class="ferr" data-err="ctaUrl"></span></label>
              </div>
              <label class="f" id="catf">Categoría que abre<select name="ctaCategoryId"><option value="">Todos los productos</option>${categories.map((c) => `<option value="${c.id}"${cur.ctaCategoryId === c.id ? " selected" : ""}>${c.parentId ? "— " : ""}${esc(c.name)}</option>`).join("")}</select></label>
              <div class="row2">
                <label class="f">Segundo botón (opcional)<input name="d.secondaryLabel" maxlength="40" value="${esc(d.secondaryLabel || "")}" placeholder="Ej. Ver ofertas"></label>
                <label class="f">Lleva a<input name="d.secondaryUrl" value="${esc(d.secondaryUrl || "")}" placeholder="#tienda o https://…"><span class="ferr" data-err="design.secondaryUrl"></span></label>
              </div>
              <label class="sw"><input type="checkbox" name="showWhatsappButton"${cur.showWhatsappButton ? " checked" : ""}> Agregar botón “Escríbenos” (WhatsApp)</label>
            </div>
            <div class="sec"><h3>Etiqueta llamativa</h3>
              <div class="row2"><label class="f">Texto<input name="d.badgeText" maxlength="30" value="${esc(d.badgeText || "")}" placeholder="Ej. -20%, NUEVO, 2×1"><span class="hint">Vacío = sin etiqueta.</span></label>
                ${field("Forma", seg("d.badgeStyle", OPT.badgeStyle, d.badgeStyle))}</div>
            </div>
            <div class="sec"><label class="sw"><input type="checkbox" name="isActive"${cur.isActive ? " checked" : ""}> Visible en la portada</label></div>
          </div>

          <div class="pane" data-pane="bg" hidden>
            <div class="sec"><h3>Fondo</h3>
              ${field("Tipo de fondo", seg("d.bgType", OPT.bgType, d.bgType))}
              ${field("Estilo base", seg("theme", OPT.theme, cur.theme), "“Rojo” usa el color principal del tema.")}
              <div class="colors">${colorField("backgroundColor", "Color de fondo", cur.backgroundColor, "#111111")}<div id="bg2f">${colorField("d.bgColor2", "Segundo color", d.bgColor2, "#d01f2a")}</div></div>
              <div id="anglef">${range("d.bgAngle", "Dirección del degradado", d.bgAngle, 0, 360, 15, "°")}</div>
              ${field("Textura", seg("d.pattern", OPT.pattern, d.pattern))}
            </div>
            <div class="sec"><div id="bgimg"></div>
              ${field("Sombra sobre la imagen", seg("d.overlay", OPT.overlay, d.overlay))}
              ${range("backgroundDim", "Oscurecer", cur.backgroundDim, 0, 95, 5, "%")}
              <label class="sw"><input type="checkbox" name="backgroundBlur"${cur.backgroundBlur ? " checked" : ""}> Desenfocar imagen de fondo</label>
            </div>
          </div>

          <div class="pane" data-pane="style" hidden>
            <div class="sec"><h3>Acomodo</h3>
              <div class="layouts">${Object.entries(LAYOUTS).map(([v, l]) => `<label><input type="radio" name="layout" value="${v}"${cur.layout === v ? " checked" : ""}><div class="lo${v === "text-center" ? " c" : ""}"><i>${v === "text-right" ? "<b></b><b class='t'></b>" : v === "text-center" ? "<b class='t'></b>" : "<b class='t'></b><b></b>"}</i>${l.replace("Texto ", "")}</div></label>`).join("")}</div>
              <div class="row2">${field("Altura del texto", seg("d.valign", OPT.valign, d.valign))}${field("Ancho del texto", seg("d.textWidth", OPT.textWidth, d.textWidth))}</div>
            </div>
            <div class="sec"><h3>Título</h3>
              ${field("Letra", seg("d.titleFont", OPT.titleFont, d.titleFont))}
              <div class="row2">${field("Tamaño", seg("titleSize", OPT.titleSize, cur.titleSize))}${field("Mayúsculas", seg("d.titleCase", OPT.titleCase, d.titleCase))}</div>
              ${range("d.titleScale", "Ajuste fino del tamaño", d.titleScale, 60, 140, 5, "%")}
              ${field("Parte resaltada", seg("d.highlightStyle", OPT.highlightStyle, d.highlightStyle))}
              <label class="sw"><input type="checkbox" name="d.highlightInline"${d.highlightInline ? " checked" : ""}> Parte resaltada en el mismo renglón</label>
              ${field("Texto pequeño (arriba)", seg("d.eyebrowStyle", OPT.eyebrowStyle, d.eyebrowStyle))}
              <label class="sw"><input type="checkbox" name="d.textShadow"${d.textShadow ? " checked" : ""}> Sombra en el texto (ayuda sobre fotos)</label>
            </div>
            <div class="sec"><h3>Colores</h3>
              <div class="colors">${colorField("accentColor", "Acento", cur.accentColor, "#d01f2a")}${colorField("textColor", "Texto", cur.textColor, "#ffffff")}</div>
            </div>
            <div class="sec"><h3>Botones</h3>
              ${field("Estilo", seg("d.buttonStyle", OPT.buttonStyle, d.buttonStyle))}
              ${field("Forma", seg("d.buttonShape", OPT.buttonShape, d.buttonShape))}
            </div>
            <div class="sec"><h3>Animación de entrada</h3>${seg("d.animation", OPT.animation, d.animation)}</div>
          </div>

          <div class="pane" data-pane="media" hidden>
            <div class="sec" id="pimgsec">
              <div id="pimgs"></div>
              ${field("Acomodo de las imágenes", seg("d.mediaStyle", OPT.mediaStyle, d.mediaStyle))}
              ${field("Tarjeta", seg("d.mediaCards", OPT.mediaCards, d.mediaCards))}
              ${range("d.mediaSize", "Tamaño de las imágenes", d.mediaSize, 60, 130, 5, "%")}
            </div>
            <label class="f" id="videof">Ruta del video<input name="videoUrl" value="${esc(cur.videoUrl || "")}" placeholder="uploads/hero/hero.mp4"><span class="ferr" data-err="videoUrl"></span></label>
            <label class="f" id="eventf">Evento<select name="eventId"><option value="">Elige…</option>${events.map((e) => `<option value="${e.id}"${cur.eventId === e.id ? " selected" : ""}>${esc(e.title)}</option>`).join("")}</select><span class="hint">El cartel del evento se muestra a un lado.</span><span class="ferr" data-err="eventId"></span></label>
          </div>
        </div>
        <div class="prev">
          <div class="bar">${icon("eye")} Vista previa en vivo<div class="seg"><label><input type="radio" name="_dev" value="d" checked><span>${icon("monitor")}</span></label><label><input type="radio" name="_dev" value="m"><span>${icon("phone")}</span></label></div></div>
          <div class="stage"><div class="frame" id="frame"></div></div>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p>
        ${slide ? `<button type="button" class="btn danger" id="del">${icon("trash")}</button>` : ""}
        <button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red" id="save">${slide ? "Guardar cambios" : "Crear banner"}</button></div>
    </form>`;
    const form = $("form", dlg),
      el = form.elements;
    const useColor = (n) => $(`[data-use="${n}"]`, dlg);

    // Lee el formulario → banner (lo que se guarda y lo que se ve en la vista previa)
    const read = () => {
      const s = { ...cur, design: { ...cur.design } };
      TEXT.forEach((n) => (s[n] = el[n].value));
      BOOL.forEach((n) => (s[n] = el[n].checked));
      COLOR.forEach((n) => (s[n] = useColor(n).checked ? el[n].value : null));
      s.ctaUrl = el.ctaUrl.value || null;
      s.ctaCategoryId = numOrNull(el.ctaCategoryId.value);
      s.videoUrl = el.videoUrl.value.trim() || null;
      s.eventId = numOrNull(el.eventId.value);
      s.backgroundDim = +el.backgroundDim.value;
      D_TEXT.forEach((n) => (s.design[n] = el["d." + n].value.trim() || (n in DESIGN && DESIGN[n] === null ? null : DESIGN[n])));
      D_NUM.forEach((n) => (s.design[n] = +el["d." + n].value));
      D_BOOL.forEach((n) => (s.design[n] = el["d." + n].checked));
      s.design.bgColor2 = useColor("d.bgColor2").checked ? el["d.bgColor2"].value : null;
      return s;
    };
    // Banner → formulario (al aplicar una plantilla o "Sorpréndeme")
    const fill = (s) => {
      const d = s.design;
      ["layout", "titleSize", "theme"].forEach((n) => (el[n].value = s[n]));
      el.backgroundBlur.checked = s.backgroundBlur;
      el.backgroundDim.value = s.backgroundDim;
      COLOR.forEach((n) => {
        useColor(n).checked = !!s[n];
        if (s[n]) el[n].value = s[n];
      });
      useColor("d.bgColor2").checked = !!d.bgColor2;
      if (d.bgColor2) el["d.bgColor2"].value = d.bgColor2;
      D_TEXT.forEach((n) => (el["d." + n].value = d[n] ?? ""));
      D_NUM.forEach((n) => (el["d." + n].value = d[n]));
      D_BOOL.forEach((n) => (el["d." + n].checked = !!d[n]));
    };
    // Muestra solo los campos que aplican
    const sync = () => {
      const t = el.type.value, bgType = el["d.bgType"].value;
      $("#videof", dlg).hidden = t !== "video";
      $("#eventf", dlg).hidden = t !== "event";
      $("#pimgsec", dlg).hidden = t !== "products";
      $("#catf", dlg).hidden = el.ctaUrl.value !== "#tienda";
      $("#bg2f", dlg).hidden = $("#anglef", dlg).hidden = bgType !== "gradient";
      $$("[data-out]", dlg).forEach((o) => (o.textContent = el[o.dataset.out].value + el[o.dataset.out].dataset.unit));
      $$("[data-use]", dlg).forEach((c) => {
        el[c.dataset.use].disabled = !c.checked;
        c.parentElement.querySelector("span").textContent = c.checked ? "Propio" : "Del tema";
      });
    };
    // Orden de los elementos (subir / bajar)
    const drawOrder = () => {
      const order = cur.design.order;
      $("#eorder", dlg).innerHTML = order
        .map((e, i) => `<div class="eo"><span>${i + 1}</span><b>${ELEMENT_NAMES[e]}</b>
          <button type="button" class="btn ghost ic" data-up="${i}"${i ? "" : " disabled"} title="Subir">${icon("up")}</button>
          <button type="button" class="btn ghost ic" data-down="${i}"${i < order.length - 1 ? "" : " disabled"} title="Bajar">${icon("down")}</button></div>`)
        .join("");
    };
    $("#eorder", dlg).onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const o = [...cur.design.order], i = +(b.dataset.up ?? b.dataset.down), j = b.dataset.up !== undefined ? i - 1 : i + 1;
      [o[i], o[j]] = [o[j], o[i]];
      cur.design.order = o;
      drawOrder();
      paint(read());
    };

    let paint = () => {};
    const mount = () => {
      const stage = $(".stage", dlg);
      paint = mountPreview($("#frame", dlg), read(), device, stage.clientWidth - 40, stage.clientHeight - 40);
    };
    let tm;
    const repaint = (soon) => {
      sync();
      clearTimeout(tm);
      soon ? paint(read()) : (tm = setTimeout(() => paint(read()), 120));
    };
    form.addEventListener("input", (e) => e.target.name !== "_dev" && repaint(false));
    form.addEventListener("change", (e) => {
      if (e.target.name === "_dev") {
        device = e.target.value === "m" ? MOBILE : DESKTOP;
        mount();
      } else repaint(true);
    });

    // Pestañas
    const showTab = (k) => {
      tab = k;
      $$("[data-tab]", dlg).forEach((b) => b.classList.toggle("on", b.dataset.tab === k));
      $$("[data-pane]", dlg).forEach((p) => (p.hidden = p.dataset.pane !== k));
    };
    $(".btabs", dlg).onclick = (e) => {
      const b = e.target.closest("[data-tab]");
      if (b) showTab(b.dataset.tab);
    };

    // Plantillas y "Sorpréndeme"
    const applyLook = (set) => {
      const s = read();
      const next = { ...s, ...BASE_LOOK, ...set, design: { ...DESIGN, order: s.design.order, secondaryLabel: s.design.secondaryLabel, secondaryUrl: s.design.secondaryUrl, badgeText: s.design.badgeText, ...(set.design || {}) } };
      // La etiqueta de la plantilla solo se usa si el banner aún no tiene una
      if (s.design.badgeText) next.design.badgeText = s.design.badgeText;
      cur = { ...cur, ...next };
      fill(cur);
      repaint(true);
    };
    $(".tpl-gal", dlg).onclick = (e) => {
      const b = e.target.closest("[data-tpl]");
      if (!b) return;
      $$("[data-tpl]", dlg).forEach((x) => x.classList.toggle("on", x === b));
      applyLook(TPL[+b.dataset.tpl].set);
    };
    const pick = (list) => list[Math.floor(Math.random() * list.length)][0];
    $("#rnd", dlg).onclick = () => {
      $$("[data-tpl]", dlg).forEach((x) => x.classList.remove("on"));
      const accents = ["#d01f2a", "#ffd400", "#00e5ff", "#c8a45a", "#22c55e", "#f97316", "#a855f7", null, null];
      applyLook({
        layout: pick(Object.entries(LAYOUTS)),
        titleSize: pick(OPT.titleSize),
        theme: Math.random() < 0.2 ? "red" : "default",
        accentColor: accents[Math.floor(Math.random() * accents.length)],
        design: {
          bgType: pick([["theme"], ["theme"], ["gradient"]]),
          bgAngle: [90, 110, 135, 160, 200][Math.floor(Math.random() * 5)],
          pattern: pick(OPT.pattern), titleFont: pick(OPT.titleFont), titleCase: pick(OPT.titleCase),
          highlightStyle: pick(OPT.highlightStyle), eyebrowStyle: pick(OPT.eyebrowStyle),
          buttonStyle: pick(OPT.buttonStyle), buttonShape: pick(OPT.buttonShape),
          mediaStyle: pick(OPT.mediaStyle), mediaCards: pick(OPT.mediaCards), animation: pick(OPT.animation),
          textWidth: pick(OPT.textWidth),
        },
      });
    };

    // Crea el banner si aún no existe (para poder subirle imágenes)
    const ensureSaved = async () => {
      if (cur.id) return;
      const saved = await AdminApi.post("hero-slides", payloadOf(read()));
      cur = { ...read(), ...saved, design: designOf(saved) };
      $(".dh h2", dlg).textContent = "Editar banner";
      $("#save", dlg).textContent = "Guardar cambios";
      toast("Banner creado");
    };
    const media = () => {
      imageManager($("#bgimg", dlg), {
        title: "Imagen de fondo",
        hint: "Se ve detrás del texto. Ajusta abajo cuánto se oscurece.",
        single: true,
        items: cur.backgroundUrl ? [{ id: 0, url: cur.backgroundUrl }] : [],
        onUpload: async (file) => {
          await ensureSaved();
          const saved = await AdminApi.post(`hero-slides/${cur.id}/background`, fileForm(file));
          cur = { ...read(), backgroundUrl: saved.backgroundUrl, images: saved.images };
          media();
          paint(read());
        },
        onDelete: async () => {
          const saved = await AdminApi.del(`hero-slides/${cur.id}/background`);
          cur = { ...read(), backgroundUrl: saved.backgroundUrl, images: saved.images };
          media();
          paint(read());
        },
      });
      imageManager($("#pimgs", dlg), {
        title: "Imágenes de productos",
        hint: "Lo ideal son 3, con fondo blanco o transparente.",
        items: cur.images,
        onUpload: async (file) => {
          await ensureSaved();
          const saved = await AdminApi.post(`hero-slides/${cur.id}/images`, fileForm(file, { alt: el.title.value.replace(/\n/g, " ") }));
          cur = { ...read(), backgroundUrl: saved.backgroundUrl, images: saved.images };
          media();
          paint(read());
        },
        onDelete: async (id) => {
          const saved = await AdminApi.del(`hero-slides/${cur.id}/images/${id}`);
          cur = { ...read(), backgroundUrl: saved.backgroundUrl, images: saved.images };
          media();
          paint(read());
        },
      });
      $$("h3", $("#bgimg", dlg)).concat($$("h3", $("#pimgs", dlg))).forEach((h) => (h.style.fontSize = "13px"));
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
        let first = null;
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = dlg.querySelector(`[data-err="${k}"]`);
          if (x) (x.textContent = m), (first ??= x);
        });
        // Abre la pestaña donde está el error
        const pane = first?.closest("[data-pane]");
        if (pane) showTab(pane.dataset.pane);
      }
    };
    dlg.onclose = refresh;
    sync();
    drawOrder();
    media();
    dlg.showModal();
    requestAnimationFrame(mount);
    addEventListener("resize", () => dlg.open && mount());
  }

  await refresh();
};
