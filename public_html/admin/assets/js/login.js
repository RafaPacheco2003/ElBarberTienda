// Panel · Inicio de sesión
(async () => {
  const { csrfToken } = await AdminApi.get("auth/csrf");
  AdminApi.setCsrf(csrfToken);
  document.querySelector("#login").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      err = document.querySelector("#err");
    err.textContent = "";
    f.querySelector("button").disabled = true;
    try {
      await AdminApi.post("auth/login", { username: f.username.value.trim().toLowerCase(), password: f.password.value });
      location.href = "index.html";
    } catch (x) {
      err.textContent = x.message;
    } finally {
      f.querySelector("button").disabled = false;
    }
  };
})();
