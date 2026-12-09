// ============================================================
// Panel · Configuración: logo, WhatsApp (número y mensajes) y
// temas de colores (tienda + panel; el original no se puede borrar).
// ============================================================
Pages.settings = async () => {
  await requireUser();
  let settings, themes;
  const load = async () => {
    [settings, themes] = await Promise.all([AdminApi.get("admin/settings"), AdminApi.get("admin/themes")]);
  };
  await load();

  const DEFAULT_TEMPLATE = "Hola, Distribuidora El Barber 👋\nVi estos productos en su página web y quiero consultar disponibilidad.\n\n*Cliente:* {nombre}\n\n*Productos* ({articulos})\n{productos}\n\n*Total: {total}*\n{por_confirmar}\n\n¡Gracias!";
  const VARS = [
    ["nombre", "Nombre del cliente", "Si no lo escribe, el renglón se quita"],
    ["productos", "Lista de productos", "Obligatorio"],
    ["total", "Total", "Ej. $450 MXN · solo si se incluyen precios"],
    ["articulos", "Número de artículos", "Ej. 3 artículos"],
    ["por_confirmar", "Aviso de precios por confirmar", "Solo si se incluyen precios y hay productos sin precio"],
  ];
  const PRICE_VARS = ["total", "por_confirmar"];
  // [clave, nombre, dónde se usa]
  const COLORS = [
    ["accent", "Color principal", "Anuncios, precios, botones del panel, resaltados"],
    ["accentDark", "Principal oscuro", "Botones al pasar el cursor, banners rojos"],
    ["dark", "Fondos oscuros", "Encabezado, portada, pie y menú del panel"],
    ["ink", "Texto", "Títulos, texto y botones negros"],
    ["background", "Fondo de la página", "Fondo general y tarjetas de producto"],
    ["soft", "Fondos suaves", "Franjas grises, fotos vacías y fondo del panel"],
    ["muted", "Texto secundario", "Marcas, descripciones y precios tachados"],
    ["line", "Bordes", "Líneas y contornos de tarjetas"],
  ];
  // Paletas para empezar rápido (luego se ajusta cada color)
  const PRESETS = [
    ["Rojo clásico", { accent: "#d01f2a", accentDark: "#a8141e", dark: "#0b0b0b", ink: "#111111", background: "#ffffff", soft: "#f4f4f4", muted: "#6f6f6f", line: "#e4e4e4" }],
    ["Azul marino", { accent: "#1d4ed8", accentDark: "#1e3a8a", dark: "#0b1324", ink: "#0f172a", background: "#ffffff", soft: "#f1f5f9", muted: "#64748b", line: "#e2e8f0" }],
    ["Dorado", { accent: "#b8892d", accentDark: "#8c6418", dark: "#111111", ink: "#1a1a1a", background: "#ffffff", soft: "#f7f3ea", muted: "#7a7365", line: "#e9e1cf" }],
    ["Verde barbería", { accent: "#15803d", accentDark: "#14532d", dark: "#0c1a12", ink: "#111827", background: "#ffffff", soft: "#f0f7f2", muted: "#5f6f66", line: "#dfe9e2" }],
    ["Vino", { accent: "#9f1239", accentDark: "#701a35", dark: "#1a0b10", ink: "#1f1115", background: "#fffdfd", soft: "#f8f1f3", muted: "#7a6268", line: "#eddde1" }],
    ["Minimal claro", { accent: "#111111", accentDark: "#3a3a3a", dark: "#f2f2f2", ink: "#111111", background: "#ffffff", soft: "#f7f7f7", muted: "#777777", line: "#e6e6e6" }],
  ];
  // colores del tema (nombres de la API) → variables CSS de la tienda
  const STORE_VARS = { accent: "--red", accentDark: "--red-d", dark: "--dark", ink: "--ink", background: "--bg", soft: "--soft", muted: "--mute", line: "--line" };
  const storeVars = (c) => Object.fromEntries(Object.entries(STORE_VARS).map(([k, v]) => [v, c[k]]));

  // Igual que la tienda (assets/js/cart.js): quita renglones cuyas variables quedan vacías
  // y, sin precios, los renglones con {total} o {por_confirmar}
  const fillTemplate = (tpl, vals, drop = []) =>
    tpl.replace(/\r/g, "").split("\n")
      .flatMap((line) => {
        const keys = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
        if (keys.some((k) => drop.includes(k))) return [];
        if (keys.length && keys.every((k) => !vals[k])) return [];
        return [line.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m))];
      })
      .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // WhatsApp: *negritas*
  const waHtml = (t) => esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

  // ---------- Miniaturas ----------
  const mockVars = (c) => `--a:${c.accent};--ad:${c.accentDark};--dk:${c.dark};--ink:${c.ink};--bg:${c.background};--sf:${c.soft};--mu:${c.muted};--ln:${c.line}`;
  // Tarjeta de la lista (compacta)
  const mock = (c, logo) => `<div class="mock" style="${mockVars(c)}">
      <div class="m-ann">ARMA TU CARRITO</div>
      <div class="m-head"><img src="${esc(img(logo))}" alt=""><b>EL BARBER</b><i></i></div>
      <div class="m-hero"><small>DESDE 2021</small><b>INSUMOS <em>PRO</em></b><span>COMPRAR</span></div>
      <div class="m-body"><div class="m-card"><div class="m-ph"></div><small>NISHMAN</small><b>Polvo Milky</b><em>$150</em><span>COMPRAR</span></div>
        <div class="m-card"><div class="m-ph"></div><small>WAHL</small><b>Cortadora</b><em>$1,250</em><span>COMPRAR</span></div></div>
    </div>`;
  // Tienda completa: cada parte indica con data-k qué color usa (para resaltarla y para tocarla)
  const fullMock = (c, logo) => `<div class="mock full" style="${mockVars(c)}">
      <div class="m-ann" data-k="accent">ENVÍOS A TODO MÉXICO · ARMA TU CARRITO</div>
      <div class="m-head" data-k="dark"><img src="${esc(img(logo))}" alt=""><b>EL BARBER</b><nav><span>Tienda</span><span>Marcas</span><span>Eventos</span></nav><i data-k="accent" style="background:var(--a)">2</i></div>
      <div class="m-hero" data-k="dark"><small data-k="accent">DESDE 2021</small><b>INSUMOS <em data-k="accent">PRO</em></b>
        <p>Máquinas, colonias, texturizantes y todo para tu barbería.</p>
        <div class="m-btns"><span class="m-btn ink" data-k="ink">VER TIENDA</span><span class="m-btn acc" data-k="accent">COMPRAR</span><span class="m-btn accd" data-k="accentDark">COMPRAR <em>al pasar el cursor</em></span></div></div>
      <div class="m-trust" data-k="soft line"><div><b data-k="ink">Envíos</b><small data-k="muted">A todo México</small></div><div><b data-k="ink">Originales</b><small data-k="muted">Garantía</small></div><div><b data-k="ink">WhatsApp</b><small data-k="muted">Respuesta rápida</small></div></div>
      <div class="m-sec" data-k="background"><h4 data-k="ink">Destacados <small data-k="muted">Ver todos →</small></h4>
        <div class="m-grid">
          <div class="m-card" data-k="background line"><div class="m-ph" data-k="soft line"></div><small data-k="muted">NISHMAN</small><b data-k="ink">Polvo Milky</b><em data-k="accent">$150 <s data-k="muted">$190</s></em><span class="m-btn ink" data-k="ink">AGREGAR</span></div>
          <div class="m-card" data-k="background line"><div class="m-ph" data-k="soft line"></div><small data-k="muted">WAHL</small><b data-k="ink">Magic Clip</b><em data-k="accent">$1,250</em><span class="m-btn acc" data-k="accent">AGREGAR <em>cursor</em></span></div>
          <div class="m-card" data-k="background line"><div class="m-ph" data-k="soft line"></div><small data-k="muted">LEVEL 3</small><b data-k="ink">Pomada</b><em data-k="accent">$220</em><span class="m-btn ink" data-k="ink">AGREGAR</span></div>
        </div></div>
      <div class="m-red" data-k="accentDark accent"><b>BANNER ROJO</b><span class="m-btn wh">VER MÁS</span></div>
      <div class="m-foot" data-k="dark"><div><b>EL BARBER</b>Distribuidora en Mérida</div><div>Tienda · Marcas · Contacto</div></div>
    </div>`;
  // Panel: mismos cálculos que brand.js (los neutros solo cambian si el tema es claro)
  const adminMock = (c, logo, useTheme) => {
    const v = (useTheme && Brand.adminVars(storeVars(c))) || {};
    const x = {
      red: v["--red"] || "#d01f2a", redsoft: v["--red-soft"] || "#fdecee", onred: v["--on-red"] || "#fff",
      side: v["--side"] || "#0f0f10", side2: v["--side-2"] || "#1f1f22",
      ink: v["--ink"] || "#141414", mu: v["--mu"] || "#6f6f74", line: v["--line"] || "#e7e7ea", bg: v["--bg"] || "#f4f4f6",
    };
    const neutral = !!v["--ink"];
    const k = (key) => (useTheme && (neutral || ["accent", "accentDark", "dark"].includes(key)) ? ` data-k="${key}"` : "");
    return `<div class="amock${Brand.lum(x.side) > 0.4 ? " light-side" : ""}" style="--x-red:${x.red};--x-redsoft:${x.redsoft};--x-onred:${x.onred};--x-side:${x.side};--x-side2:${x.side2};--x-ink:${x.ink};--x-mu:${x.mu};--x-line:${x.line};--x-bg:${x.bg}">
      <div class="a-side"${k("dark")}><div class="a-logo"><img src="${esc(img(logo))}" alt="">PANEL</div><span>Inicio</span><span class="on"${k("accent")}>Productos</span><span>Categorías</span><span>Marcas</span><span>Portada</span><i class="a-av"${k("accent")}>R</i></div>
      <div class="a-main"${k("soft")}><div class="a-head"><b${k("ink")}>Productos</b><span class="a-btn"${k("accent")}>+ Agregar</span></div>
        <div class="a-card"${k("line")}>
          <div class="a-row"><i></i><div><b>Polvo Milky</b><small${k("muted")}>Nishman · $150</small></div><span class="a-pill"${k("accent")}>Destacado</span></div>
          <div class="a-row"><i></i><div><b>Magic Clip</b><small${k("muted")}>Wahl · $1,250</small></div><span class="a-pill"${k("accent")}>Nuevo</span></div>
          <div class="a-row"><i></i><div><b>Pomada</b><small${k("muted")}>Level 3 · $220</small></div><span></span></div>
        </div></div></div>`;
  };

  // Avisos de lectura (contraste WCAG)
  const contrast = (a, b) => {
    const [x, y] = [Brand.lum(a), Brand.lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const warnings = (c) => {
    const w = [];
    if (contrast(c.accent, "#ffffff") < 3) w.push("El texto blanco sobre el color principal (barra de anuncios, botones) se lee poco.");
    if (contrast(c.dark, "#ffffff") < 3) w.push("El texto blanco sobre los fondos oscuros (encabezado, portada, pie) se lee poco.");
    if (contrast(c.ink, c.background) < 4.5) w.push("El texto se lee poco sobre el fondo de la página.");
    if (contrast(c.muted, c.background) < 3) w.push("El texto secundario casi no se ve sobre el fondo.");
    if (contrast(c.accent, c.background) < 2.5) w.push("Los precios (color principal) casi no se ven sobre el fondo.");
    return w;
  };

  function render() {
    const active = themes.find((t) => t.id === settings.activeThemeId) || themes[0];
    $("#main").innerHTML = `
      <div class="sticky"><div class="ph"><div class="tt"><h1>Configuración</h1><p>Logo, WhatsApp y colores de la tienda y del panel.</p></div>
        <a class="btn ln" href="../" target="_blank">${icon("ext")} Ver tienda</a>
        <button class="btn red" id="save">${icon("check")} Guardar cambios</button></div></div>
      <div class="settings">
        <div class="card pad sec-card" id="logo-card"></div>
        <div class="card pad sec-card">
          <h2>WhatsApp</h2><p class="hint">A este número llegan los pedidos del carrito y los mensajes de los botones de WhatsApp.</p>
          <div class="row2">
            <label class="f">Número (con código de país)<input name="whatsappNumber" inputmode="tel" value="${esc(settings.whatsappNumber)}" placeholder="52 999 123 4567"><span class="hint">México: 52 + los 10 dígitos.</span><span class="ferr" data-err="whatsappNumber"></span></label>
            <div class="f">Probar<a class="btn ln" id="trywa" target="_blank" rel="noopener">${icon("ext")} Abrir chat de prueba</a></div>
          </div>
          <label class="f">Mensaje de los botones “Escríbenos”<input name="whatsappMessage" value="${esc(settings.whatsappMessage)}"><span class="ferr" data-err="whatsappMessage"></span></label>
        </div>
        <div class="card pad sec-card wide">
          <div class="ch" style="padding:0"><div><h2>Mensaje del carrito</h2><p class="hint">Así llega el pedido a tu WhatsApp. Toca una variable para insertarla donde está el cursor.</p></div>
            <button class="btn ghost sm" id="reset-tpl">Restaurar original</button></div>
          <label class="sw"><input type="checkbox" name="cartShowPrices"${settings.cartShowPrices ? " checked" : ""}> Incluir precios y total en el mensaje</label>
          <p class="hint" style="margin:-8px 0 0">Apagado: el mensaje solo lleva los productos y las cantidades (tú confirmas el precio por WhatsApp).</p>
          <div class="tpl">
            <div class="stack">
              <div class="vars">${VARS.map(([k, l, h]) => `<button type="button" class="chip" data-var="${k}" title="${esc(h)}">{${k}} <span>${l}</span></button>`).join("")}</div>
              <textarea name="cartTemplate" rows="12" spellcheck="false">${esc(settings.cartTemplate)}</textarea>
              <span class="ferr" data-err="cartTemplate"></span>
              <p class="hint" style="margin:0">Usa *asteriscos* para <b>negritas</b>. Un renglón cuyas variables quedan vacías no se envía; sin precios, tampoco los renglones con {total} o {por_confirmar}.</p>
            </div>
            <div class="wa-prev"><div class="wa-top">${icon("phone")} Vista previa <label class="sw" style="margin-left:auto;font-size:12.5px"><input type="checkbox" id="withname" checked> Con nombre</label></div>
              <div class="wa-chat"><div class="bubble" id="bubble"></div></div></div>
          </div>
        </div>
        <div class="card pad sec-card wide">
          <div class="ch" style="padding:0"><div><h2>Colores</h2><p class="hint">Tema activo: <b>${esc(active?.name || "")}</b>. Se usa en la tienda y en este panel. El tema original siempre queda guardado.</p></div>
            <button class="btn" id="new-theme">${icon("plus")} Nuevo tema</button></div>
          <label class="sw"><input type="checkbox" id="admin-theme"${settings.adminUseTheme ? " checked" : ""}> Usar los colores del tema también en el panel de administración</label>
          <div class="themes">${themes
            .map(
              (t) => `<div class="theme${t.id === active?.id ? " on" : ""}" data-id="${t.id}">${mock(t.colors, settings.logoUrl)}
              <div class="tb"><div class="name"><b>${esc(t.name)}</b><span>${t.id === active?.id ? '<span class="pill on">En uso</span>' : ""}${t.isDefault ? ' <span class="pill">🔒 Original</span>' : ""}</span></div>
                <div class="swatches">${COLORS.map(([k, l]) => `<i style="background:${t.colors[k]}" title="${esc(l)}"></i>`).join("")}</div>
                <div class="acts">
                  ${t.id === active?.id ? "" : `<button class="btn red sm" data-use>Usar este tema</button>`}
                  <button class="btn ln sm" data-view>${icon("eye")} Vista completa</button>
                  <button class="btn ln sm" data-dup>Duplicar</button>
                  ${t.isDefault ? "" : `<button class="btn ghost ic" data-edit title="Editar">${icon("edit")}</button><button class="btn ghost ic" data-del title="Eliminar">${icon("trash")}</button>`}
                </div></div></div>`,
            )
            .join("")}</div>
        </div>
      </div>
      <dialog class="drawer wide" id="dlg"></dialog>`;
    renderLogo();
    bindWhatsapp();
    bindThemes();
  }

  // ---------- Logo ----------
  function renderLogo() {
    const el = $("#logo-card");
    const isDefault = settings.logoUrl === settings.defaultLogoUrl;
    el.innerHTML = `<h2>Logo</h2><p class="hint">Es el logo principal: se ve en la tienda (encabezado, pie de página y productos sin foto) y en el panel (menú, barra superior e inicio de sesión).</p>
      <div class="logo-row"><div class="logo-pv"><img src="${esc(img(settings.logoUrl))}" alt=""><b>EL BARBER</b></div>
        <div class="stack"><div class="drop wide">${icon("camera")}<span>Cambiar logo</span><small>PNG con fondo transparente, de preferencia cuadrado · JPG, PNG o WEBP · 5 MB</small></div>
        ${isDefault ? "" : `<button class="btn ln sm" id="reset-logo">Volver al logo original</button>`}</div></div>`;
    const done = async (data) => {
      settings = { ...settings, ...data };
      await Brand.refresh(); // el panel cambia de logo al instante
      render();
    };
    dropZone($(".drop", el), (file) => run(async () => done(await AdminApi.post("settings/logo", fileForm(file))), "Logo actualizado en la tienda y el panel").catch(() => {}));
    if ($("#reset-logo")) $("#reset-logo").onclick = () => run(async () => done(await AdminApi.del("settings/logo")), "Logo original restaurado").catch(() => {});
  }

  // ---------- WhatsApp y mensaje del carrito ----------
  const savePayload = (over = {}) => ({
    whatsappNumber: $("[name=whatsappNumber]").value,
    whatsappMessage: $("[name=whatsappMessage]").value,
    cartTemplate: $("[name=cartTemplate]").value,
    cartShowPrices: $("[name=cartShowPrices]").checked,
    adminUseTheme: $("#admin-theme").checked,
    ...over,
  });
  function bindWhatsapp() {
    const num = $("[name=whatsappNumber]"), gen = $("[name=whatsappMessage]"), tpl = $("[name=cartTemplate]"), prices = $("[name=cartShowPrices]");
    const sample = () => {
      const withPrices = prices.checked;
      return fillTemplate(
        tpl.value,
        {
          nombre: $("#withname").checked ? "Juan Pérez" : "",
          productos: withPrices
            ? "• 2 × Polvo Nishman Milky ($150 c/u) — $300\n• 1 × Cortadora Wahl Magic Clip — precio por confirmar"
            : "• 2 × Polvo Nishman Milky\n• 1 × Cortadora Wahl Magic Clip",
          total: "$300 MXN",
          articulos: "3 artículos",
          por_confirmar: "Precio por confirmar: 1 producto.",
        },
        withPrices ? [] : PRICE_VARS,
      );
    };
    const paint = () => {
      $("#bubble").innerHTML = waHtml(sample()) + `<span class="time">12:30</span>`;
      $("#trywa").href = `https://wa.me/${num.value.replace(/\D/g, "")}?text=${encodeURIComponent(gen.value)}`;
      // Las variables de precios se ven apagadas cuando no se incluyen precios
      PRICE_VARS.forEach((k) => ($(`[data-var="${k}"]`).style.opacity = prices.checked ? "" : ".45"));
    };
    [num, gen, tpl].forEach((i) => i.addEventListener("input", paint));
    prices.onchange = paint;
    $("#withname").onchange = paint;
    $$("[data-var]").forEach(
      (b) =>
        (b.onclick = () => {
          const v = `{${b.dataset.var}}`, s = tpl.selectionStart, e = tpl.selectionEnd;
          tpl.setRangeText(v, s, e, "end");
          tpl.focus();
          paint();
        }),
    );
    $("#reset-tpl").onclick = () => {
      tpl.value = DEFAULT_TEMPLATE;
      paint();
      toast("Mensaje original restaurado (falta guardar)");
    };
    $("#save").onclick = async () => {
      $$("[data-err]").forEach((x) => (x.textContent = ""));
      try {
        settings = { ...settings, ...(await AdminApi.put("settings", savePayload())) };
        num.value = settings.whatsappNumber;
        toast("Configuración guardada");
      } catch (err) {
        toast(err.message, true);
        Object.entries(err.errors || {}).forEach(([k, m]) => {
          const x = $(`[data-err="${k}"]`);
          if (x) x.textContent = m;
        });
      }
    };
    paint();
  }

  // ---------- Temas de colores ----------
  function bindThemes() {
    // Se guarda al momento (con los datos de WhatsApp YA guardados, no los que se estén editando)
    $("#admin-theme").onchange = async (e) => {
      const on = e.target.checked;
      try {
        const saved = await AdminApi.put("settings", {
          whatsappNumber: settings.whatsappNumber, whatsappMessage: settings.whatsappMessage, cartTemplate: settings.cartTemplate,
          cartShowPrices: settings.cartShowPrices, adminUseTheme: on,
        });
        settings = { ...settings, ...saved };
        await Brand.refresh();
        toast(on ? "El panel ahora usa los colores del tema" : "El panel vuelve a sus colores originales");
      } catch (err) {
        e.target.checked = !on;
        toast(err.message, true);
      }
    };
    $("#new-theme").onclick = () => openTheme(null, themes.find((t) => t.isDefault));
    $(".themes").onclick = async (e) => {
      const card = e.target.closest("[data-id]"), b = e.target.closest("button");
      if (!card) return;
      const t = themes.find((x) => x.id == card.dataset.id);
      // Tocar la miniatura abre la vista completa
      if (!b && e.target.closest(".mock")) return openTheme(t.isDefault ? null : t, t, { view: t.isDefault });
      if (!b) return;
      if (b.dataset.use !== undefined) {
        await run(() => AdminApi.put(`themes/${t.id}/activate`), `Tema “${t.name}” aplicado a la tienda y al panel`).catch(() => {});
        await load();
        await Brand.refresh();
        render();
      }
      if (b.dataset.view !== undefined) openTheme(t.isDefault ? null : t, t, { view: t.isDefault });
      if (b.dataset.dup !== undefined) openTheme(null, t);
      if (b.dataset.edit !== undefined) openTheme(t, t);
      if (b.dataset.del !== undefined && (await confirmBox(`¿Eliminar el tema “${t.name}”?`, t.id === settings.activeThemeId ? "Está en uso: la tienda volverá al tema original." : "Esta acción no se puede deshacer."))) {
        await run(() => AdminApi.del(`themes/${t.id}`), "Tema eliminado").catch(() => {});
        await load();
        await Brand.refresh();
        render();
      }
    };
  }

  // Editor de tema: vista previa COMPLETA de la tienda y del panel.
  // Al pasar el cursor por un color se marcan las partes donde se usa; al tocar una parte se abre su color.
  // view: true = solo ver (tema original), con opción de duplicarlo.
  function openTheme(theme, base, { view = false } = {}) {
    const dlg = $("#dlg");
    const c = { ...base.colors };
    let mode = "both";
    const isActive = theme && theme.id === settings.activeThemeId;
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${view ? `Tema “${esc(base.name)}”` : theme ? "Editar tema" : "Nuevo tema"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="theme-ed">
        <div class="form">
          ${view
            ? `<p class="hint" style="margin:0">El tema original no se puede modificar. Duplícalo para hacer tu versión.</p>`
            : `<label class="f">Nombre del tema<input name="name" value="${esc(theme ? theme.name : `${base.name} (copia)`)}" required><span class="ferr" data-err="name"></span></label>
          <div class="stack"><b style="font-size:13px">Empezar con una paleta</b><div class="presets">${PRESETS.map(
            ([n, p], i) => `<button type="button" data-preset="${i}"><i><b style="background:${p.dark}"></b><b style="background:${p.accent}"></b><b style="background:${p.soft}"></b></i>${esc(n)}</button>`,
          ).join("")}</div></div>`}
          <div class="stack"><b style="font-size:13px">Colores <span class="mu" style="font-weight:500">· pasa el cursor para ver dónde se usa cada uno</span></b>
          <div class="cpick">${COLORS.map(
            ([k, l, h]) => `<label class="cp" data-c="${k}"><input type="color" name="${k}" value="${c[k]}"${view ? " disabled" : ""}><div><b>${l}</b><span>${h}</span></div><code>${c[k]}</code></label>`,
          ).join("")}</div></div>
          <div class="warns" id="warns"></div>
        </div>
        <div class="pvw" id="pvw">
          <div class="bar">${icon("eye")} Vista previa${isActive ? ' · <span class="pill on">Este tema está en uso</span>' : ""}
            <div class="seg"><label><input type="radio" name="pmode" value="both" checked><span>Tienda y panel</span></label><label><input type="radio" name="pmode" value="store"><span>Tienda</span></label><label><input type="radio" name="pmode" value="admin"><span>Panel</span></label></div></div>
          <div id="tpv"></div>
        </div>
      </div>
      <div class="df"><p class="err" id="ferr"></p><button type="button" class="btn ln" data-close>${view ? "Cerrar" : "Cancelar"}</button>
        ${view ? `<button type="button" class="btn red" id="dup">Duplicar para editar</button>` : `<button class="btn red">${theme ? "Guardar tema" : "Crear tema"}</button>`}</div>
    </form>`;
    const form = $("form", dlg), pvw = $("#pvw", dlg);
    const paint = () => {
      COLORS.forEach(([k]) => {
        c[k] = form.elements[k].value;
        form.elements[k].closest(".cp").querySelector("code").textContent = c[k];
      });
      const store = `<div class="pv-box"><span>Tienda</span>${fullMock(c, settings.logoUrl)}</div>`;
      const useAdmin = $("#admin-theme")?.checked ?? settings.adminUseTheme;
      const neutral = !!(Brand.adminVars(storeVars(c)) || {})["--ink"];
      const admin = `<div class="pv-box"><span>Panel de administración</span>${adminMock(c, settings.logoUrl, useAdmin)}
        <p class="pv-note">${!useAdmin ? "El panel está configurado para usar sus colores originales." : neutral ? "El panel usa todos los colores del tema." : "Como el fondo del tema es oscuro, el panel solo toma el color principal y el fondo oscuro (así siempre se lee)."}</p></div>`;
      $("#tpv", dlg).innerHTML = `<div class="pv-grid${mode === "both" ? " both" : ""}">${mode !== "admin" ? store : ""}${mode !== "store" ? admin : ""}</div>`;
      $("#warns", dlg).innerHTML = warnings(c).map((w) => `<p>⚠️ ${esc(w)}</p>`).join("");
    };
    form.addEventListener("input", (e) => e.target.name !== "pmode" && paint());
    form.addEventListener("change", (e) => {
      if (e.target.name === "pmode") (mode = e.target.value), paint();
    });
    // Resaltar dónde se usa cada color
    const hl = (k) => {
      k ? (pvw.dataset.hl = k) : delete pvw.dataset.hl;
      $$(".cp", dlg).forEach((x) => x.classList.toggle("hl", x.dataset.c === k));
    };
    $$(".cp", dlg).forEach((row) => {
      row.onmouseenter = () => hl(row.dataset.c);
      row.onmouseleave = () => hl(null);
      $("input", row).onfocus = () => hl(row.dataset.c);
      $("input", row).onblur = () => hl(null);
    });
    // Tocar una parte de la vista previa: marca su color y lo abre para cambiarlo
    pvw.onmouseover = (e) => {
      const part = e.target.closest("[data-k]");
      if (part && !$(".cp:hover", dlg)) hl(part.dataset.k.split(" ")[0]);
    };
    pvw.onmouseleave = () => hl(null);
    pvw.onclick = (e) => {
      const part = e.target.closest("[data-k]");
      if (!part || view) return;
      const input = form.elements[part.dataset.k.split(" ")[0]];
      input.closest(".cp").scrollIntoView({ block: "nearest", behavior: "smooth" });
      input.click();
    };
    $$("[data-preset]", dlg).forEach(
      (b) =>
        (b.onclick = () => {
          const p = PRESETS[+b.dataset.preset][1];
          COLORS.forEach(([k]) => (form.elements[k].value = p[k]));
          paint();
        }),
    );
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    if ($("#dup", dlg)) $("#dup", dlg).onclick = () => openTheme(null, base);
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (view) return;
      $("#ferr", dlg).textContent = "";
      const body = { name: form.elements.name.value, ...c };
      try {
        theme ? await AdminApi.put(`themes/${theme.id}`, body) : await AdminApi.post("themes", body);
        toast(theme ? "Tema guardado" : "Tema creado. Toca “Usar este tema” para aplicarlo.");
        dlg.close();
        await load();
        if (isActive) await Brand.refresh();
        render();
      } catch (err) {
        $("#ferr", dlg).textContent = err.message;
      }
    };
    paint();
    dlg.showModal();
  }

  render();
};
