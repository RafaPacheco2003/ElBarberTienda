// ============================================================
// ADMIN-API.JS — Llamadas a la API del panel (con sesión y token CSRF).
// ============================================================
const AdminApi = (() => {
  const BASE = "../api/";
  let csrf = null;

  async function request(method, path, body) {
    const opts = { method, credentials: "same-origin", headers: { Accept: "application/json" } };
    if (csrf) opts.headers["X-CSRF-Token"] = csrf;
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(BASE + path, opts);
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (res.status === 401 && !path.startsWith("auth/login")) {
      location.href = "login.html";
      throw new Error("Sesión expirada");
    }
    if (!res.ok) {
      const err = new Error((data && data.message) || "Ocurrió un error.");
      err.errors = (data && data.errors) || {};
      throw err;
    }
    return data;
  }

  return {
    setCsrf: (t) => (csrf = t),
    get: (p) => request("GET", p),
    post: (p, b) => request("POST", p, b),
    put: (p, b) => request("PUT", p, b),
    del: (p) => request("DELETE", p),
  };
})();
