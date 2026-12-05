// ============================================================
// Panel · Configuración: logo, WhatsApp (número y mensajes) y
// temas de colores de la tienda (el original no se puede borrar).
// ============================================================
Pages.settings = async () => {
  await requireUser();
  let settings, themes;
  const load = async () => {
    [settings, themes] = await Promise.all([AdminApi.get("admin/settings"), AdminApi.get("admin/themes")]);
  };
  await load();

  const DEFAULT_TEMPLATE = "Hola, quiero consultar disponibilidad:\n\n*Cliente:* {nombre}\n\n*Productos*\n{productos}\n\n*Total: {total}* ({articulos})\n{por_confirmar}";
  const VARS = [
    ["nombre", "Nombre del cliente", "Si no lo escribe, el renglón se quita"],
    ["productos", "Lista de productos", "Obligatorio"],
    ["total", "Total", "Ej. $450 MXN"],
    ["articulos", "Número de artículos", "Ej. 3 artículos"],
    ["por_confirmar", "Aviso de precios por confirmar", "Solo aparece si hay productos sin precio"],
  ];
  const COLORS = [
    ["accent", "Color principal", "Botones, precios y barra de anuncios"],
    ["accentDark", "Principal oscuro", "Al pasar el cursor por los botones"],
    ["dark", "Fondos oscuros", "Encabezado, portada y pie de página"],
    ["ink", "Texto", "Títulos y texto principal"],
    ["background", "Fondo de la página", ""],
    ["soft", "Fondos suaves", "Secciones y tarjetas grises"],
    ["muted", "Texto secundario", "Marcas y descripciones"],
    ["line", "Bordes", "Líneas y contornos"],
  ];
  // Igual que la tienda (assets/js/cart.js): quita renglones cuyas variables quedan vacías
  const fillTemplate = (tpl, vals) =>
    tpl.replace(/\r/g, "").split("\n")
      .flatMap((line) => {
        const keys = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
        if (keys.length && keys.every((k) => !vals[k])) return [];
        return [line.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m))];
      })
      .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // WhatsApp: *negritas*
  const waHtml = (t) => esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

  // Mini tienda pintada con los colores de un tema
  const mock = (c, logo) => `<div class="mock" style="--a:${c.accent};--ad:${c.accentDark};--dk:${c.dark};--ink:${c.ink};--bg:${c.background};--sf:${c.soft};--mu:${c.muted};--ln:${c.line}">
      <div class="m-ann">ARMA TU CARRITO</div>
      <div class="m-head"><img src="${esc(img(logo))}" alt=""><b>EL BARBER</b><i></i></div>
      <div class="m-hero"><small>DESDE 2021</small><b>INSUMOS <em>PRO</em></b><span>COMPRAR</span></div>
      <div class="m-body"><div class="m-card"><div class="m-ph"></div><small>NISHMAN</small><b>Polvo Milky</b><em>$150</em><span>COMPRAR</span></div>
        <div class="m-card"><div class="m-ph"></div><small>WAHL</small><b>Cortadora</b><em>$1,250</em><span>COMPRAR</span></div></div>
    </div>`;

  function render() {
    const active = themes.find((t) => t.id === settings.activeThemeId) || themes[0];
    $("#main").innerHTML = `
      <div class="sticky"><div class="ph"><div class="tt"><h1>Configuración</h1><p>Logo, WhatsApp y colores de la tienda.</p></div>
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
          <div class="tpl">
            <div class="stack">
              <div class="vars">${VARS.map(([k, l, h]) => `<button type="button" class="chip" data-var="${k}" title="${esc(h)}">{${k}} <span>${l}</span></button>`).join("")}</div>
              <textarea name="cartTemplate" rows="12" spellcheck="false">${esc(settings.cartTemplate)}</textarea>
              <span class="ferr" data-err="cartTemplate"></span>
              <p class="hint" style="margin:0">Usa *asteriscos* para <b>negritas</b>. Un renglón cuyas variables quedan vacías no se envía.</p>
            </div>
            <div class="wa-prev"><div class="wa-top">${icon("phone")} Vista previa <label class="sw" style="margin-left:auto;font-size:12.5px"><input type="checkbox" id="withname" checked> Con nombre</label></div>
              <div class="wa-chat"><div class="bubble" id="bubble"></div></div></div>
          </div>
        </div>
        <div class="card pad sec-card wide">
          <div class="ch" style="padding:0"><div><h2>Colores de la tienda</h2><p class="hint">Tema activo: <b>${esc(active?.name || "")}</b>. El tema original siempre queda guardado.</p></div>
            <button class="btn" id="new-theme">${icon("plus")} Nuevo tema</button></div>
          <div class="themes">${themes
            .map(
              (t) => `<div class="theme${t.id === active?.id ? " on" : ""}" data-id="${t.id}">${mock(t.colors, settings.logoUrl)}
              <div class="tb"><div class="name"><b>${esc(t.name)}</b><span>${t.id === active?.id ? '<span class="pill on">En uso</span>' : ""}${t.isDefault ? ' <span class="pill">🔒 Original</span>' : ""}</span></div>
                <div class="swatches">${COLORS.map(([k]) => `<i style="background:${t.colors[k]}"></i>`).join("")}</div>
                <div class="acts">
                  ${t.id === active?.id ? "" : `<button class="btn red sm" data-use>Usar este tema</button>`}
                  <button class="btn ln sm" data-dup>Duplicar</button>
                  ${t.isDefault ? "" : `<button class="btn ghost ic" data-edit title="Editar">${icon("edit")}</button><button class="btn ghost ic" data-del title="Eliminar">${icon("trash")}</button>`}
                </div></div></div>`,
            )
            .join("")}</div>
        </div>
      </div>
      <dialog class="drawer" id="dlg"></dialog>`;
    renderLogo();
    bindWhatsapp();
    bindThemes();
  }

  // ---------- Logo ----------
  function renderLogo() {
    const el = $("#logo-card");
    const isDefault = settings.logoUrl === settings.defaultLogoUrl;
    el.innerHTML = `<h2>Logo</h2><p class="hint">Se ve en el encabezado, en el pie de página y cuando un producto no tiene foto.</p>
      <div class="logo-row"><div class="logo-pv"><img src="${esc(img(settings.logoUrl))}" alt=""><b>EL BARBER</b></div>
        <div class="stack"><div class="drop wide">${icon("camera")}<span>Cambiar logo</span><small>PNG con fondo transparente, de preferencia cuadrado</small></div>
        ${isDefault ? "" : `<button class="btn ln sm" id="reset-logo">Volver al logo original</button>`}</div></div>`;
    dropZone($(".drop", el), (file) =>
      run(async () => {
        settings = { ...settings, ...(await AdminApi.post("settings/logo", fileForm(file))) };
        render();
      }, "Logo actualizado").catch(() => {}),
    );
    if ($("#reset-logo"))
      $("#reset-logo").onclick = () =>
        run(async () => {
          settings = { ...settings, ...(await AdminApi.del("settings/logo")) };
          render();
        }, "Logo original restaurado").catch(() => {});
  }

  // ---------- WhatsApp y mensaje del carrito ----------
  function bindWhatsapp() {
    const num = $("[name=whatsappNumber]"), gen = $("[name=whatsappMessage]"), tpl = $("[name=cartTemplate]");
    const sample = () =>
      fillTemplate(tpl.value, {
        nombre: $("#withname").checked ? "Juan Pérez" : "",
        productos: "• 2 × Polvo Nishman Milky ($150 c/u) — $300\n• 1 × Cortadora Wahl Magic Clip — precio por confirmar",
        total: "$300 MXN",
        articulos: "3 artículos",
        por_confirmar: "Precio por confirmar: 1 producto.",
      });
    const paint = () => {
      $("#bubble").innerHTML = waHtml(sample()) + `<span class="time">12:30</span>`;
      $("#trywa").href = `https://wa.me/${num.value.replace(/\D/g, "")}?text=${encodeURIComponent(gen.value)}`;
    };
    [num, gen, tpl].forEach((i) => i.addEventListener("input", paint));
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
        settings = { ...settings, ...(await AdminApi.put("settings", { whatsappNumber: num.value, whatsappMessage: gen.value, cartTemplate: tpl.value })) };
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
    $("#new-theme").onclick = () => openTheme(null, themes.find((t) => t.isDefault));
    $(".themes").onclick = async (e) => {
      const card = e.target.closest("[data-id]"), b = e.target.closest("button");
      if (!card || !b) return;
      const t = themes.find((x) => x.id == card.dataset.id);
      if (b.dataset.use !== undefined) {
        await run(() => AdminApi.put(`themes/${t.id}/activate`), `Tema “${t.name}” aplicado a la tienda`).catch(() => {});
        await load();
        render();
      }
      if (b.dataset.dup !== undefined) openTheme(null, t);
      if (b.dataset.edit !== undefined) openTheme(t, t);
      if (b.dataset.del !== undefined && (await confirmBox(`¿Eliminar el tema “${t.name}”?`, t.id === settings.activeThemeId ? "Está en uso: la tienda volverá al tema original." : "Esta acción no se puede deshacer."))) {
        await run(() => AdminApi.del(`themes/${t.id}`), "Tema eliminado").catch(() => {});
        await load();
        render();
      }
    };
  }

  // Editor de tema: colores con vista previa en vivo
  function openTheme(theme, base) {
    const dlg = $("#dlg");
    const c = { ...base.colors };
    dlg.innerHTML = `<form style="display:contents" novalidate>
      <div class="dh"><h2>${theme ? "Editar tema" : "Nuevo tema"}</h2><button type="button" class="btn ghost ic" data-close>${icon("x")}</button></div>
      <div class="db">
        <div class="sec"><label class="f">Nombre del tema<input name="name" value="${esc(theme ? theme.name : `${base.name} (copia)`)}" required><span class="ferr" data-err="name"></span></label></div>
        <div class="sec"><h3>Vista previa</h3><div id="tpv"></div></div>
        <div class="sec"><h3>Colores</h3><div class="cpick">${COLORS.map(
          ([k, l, h]) => `<label class="cp"><input type="color" name="${k}" value="${c[k]}"><div><b>${l}</b><span>${h}</span></div><code>${c[k]}</code></label>`,
        ).join("")}</div></div>
      </div>
      <div class="df"><p class="err" id="ferr"></p><button type="button" class="btn ln" data-close>Cancelar</button><button class="btn red">${theme ? "Guardar tema" : "Crear tema"}</button></div>
    </form>`;
    const form = $("form", dlg);
    const paint = () => {
      COLORS.forEach(([k]) => {
        c[k] = form.elements[k].value;
        form.elements[k].closest(".cp").querySelector("code").textContent = c[k];
      });
      $("#tpv", dlg).innerHTML = mock(c, settings.logoUrl);
    };
    form.addEventListener("input", paint);
    $$("[data-close]", dlg).forEach((b) => (b.onclick = () => dlg.close()));
    form.onsubmit = async (e) => {
      e.preventDefault();
      $("#ferr", dlg).textContent = "";
      const body = { name: form.elements.name.value, ...c };
      try {
        theme ? await AdminApi.put(`themes/${theme.id}`, body) : await AdminApi.post("themes", body);
        toast(theme ? "Tema guardado" : "Tema creado. Toca “Usar este tema” para aplicarlo.");
        dlg.close();
        await load();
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
