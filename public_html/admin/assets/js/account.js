// ============================================================
// Panel · Mi cuenta: nombre, usuario y contraseña de quien inició sesión.
// Para guardar SIEMPRE se pide la contraseña actual.
// ============================================================
Pages.account = async () => {
  const user = await requireUser();
  const HINT = "Mínimo 10 caracteres. Mejor una frase: ej. “Navaja-Roja-2026”.";
  const pw = (name, label, extra = "") =>
    `<label class="f">${label}<span class="pw"><input name="${name}" type="password" autocomplete="${name === "currentPassword" ? "current-password" : "new-password"}"><button type="button" data-eye aria-label="Mostrar contraseña">${icon("eye")}</button></span>${extra}<span class="ferr" data-err="${name}"></span></label>`;
  $("#main").innerHTML = `
    <div class="sticky"><div class="ph"><div class="tt"><h1>Mi cuenta</h1><p>Tu nombre, tu usuario para entrar al panel y tu contraseña.</p></div></div></div>
    <form class="settings acct" id="acct" autocomplete="off" novalidate>
      <div class="card pad sec-card wide">
        <h2>Datos de acceso</h2>
        <div class="row2">
          <label class="f">Nombre<input name="name" value="${esc(user.name)}" maxlength="100"><span class="hint">Así apareces en el panel.</span><span class="ferr" data-err="name"></span></label>
          <label class="f">Usuario<input name="username" value="${esc(user.username)}" maxlength="50" autocapitalize="none" spellcheck="false"><span class="hint">Con este entras al panel. Evita “admin”.</span><span class="ferr" data-err="username"></span></label>
        </div>
      </div>
      <div class="card pad sec-card wide">
        <h2>Cambiar contraseña</h2><p class="hint">Déjala vacía si no la quieres cambiar.</p>
        <div class="row2">
          ${pw("newPassword", "Contraseña nueva", `<span class="meter"><i></i></span><span class="hint" id="pwhint">${HINT}</span>`)}
          ${pw("repeatPassword", "Repite la contraseña nueva")}
        </div>
      </div>
      <div class="card pad sec-card wide">
        <h2>Confirma que eres tú</h2><p class="hint">Para guardar cualquier cambio escribe tu contraseña actual.</p>
        <div class="row2">${pw("currentPassword", "Contraseña actual")}<div class="f" style="align-self:end"><button class="btn red" id="save">${icon("check")} Guardar cambios</button></div></div>
      </div>
    </form>`;
  const f = $("#acct");
  $$("[data-eye]", f).forEach(
    (b) =>
      (b.onclick = () => {
        const i = b.previousElementSibling;
        i.type = i.type === "password" ? "text" : "password";
      }),
  );
  // Medidor sencillo: largo + variedad de caracteres
  const meter = () => {
    const v = f.newPassword.value;
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((r) => r.test(v)).length;
    const score = !v ? 0 : v.length < 10 ? 1 : Math.min(4, kinds + (v.length >= 14 ? 1 : 0));
    const bar = $(".meter i", f);
    bar.style.width = score * 25 + "%";
    bar.style.background = ["", "#d33", "#e08a00", "#7cb342", "#2e7d32"][score];
    $("#pwhint").textContent = !v ? HINT : ["", "Muy corta", "Regular", "Buena", "Muy buena"][score];
  };
  f.newPassword.oninput = meter;
  f.onsubmit = async (e) => {
    e.preventDefault();
    $$("[data-err]", f).forEach((x) => (x.textContent = ""));
    const bad = (k, m) => {
      $(`[data-err="${k}"]`, f).textContent = m;
      toast(m, true);
    };
    if (f.newPassword.value !== f.repeatPassword.value) return bad("repeatPassword", "Las contraseñas nuevas no coinciden.");
    if (!f.currentPassword.value) return bad("currentPassword", "Escribe tu contraseña actual para guardar.");
    const btn = $("#save");
    btn.disabled = true;
    try {
      const { user: u, csrfToken } = await AdminApi.put("auth/account", {
        name: f.name.value,
        username: f.username.value.trim().toLowerCase(),
        currentPassword: f.currentPassword.value,
        newPassword: f.newPassword.value,
      });
      if (csrfToken) AdminApi.setCsrf(csrfToken);
      ["newPassword", "repeatPassword", "currentPassword"].forEach((k) => (f[k].value = ""));
      meter();
      f.username.value = u.username;
      $(".side .who b").textContent = u.name;
      $(".side .who .av").textContent = u.name.charAt(0);
      Object.assign(user, u);
      toast(`Guardado. Tu usuario para entrar es: ${u.username}`);
    } catch (err) {
      toast(err.message, true);
      Object.entries(err.errors || {}).forEach(([k, m]) => {
        const x = $(`[data-err="${k}"]`, f);
        if (x) x.textContent = m;
      });
    } finally {
      btn.disabled = false;
    }
  };
};
