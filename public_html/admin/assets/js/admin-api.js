// ============================================================
// ADMIN-API.JS — Llamadas a la API del panel (con sesión y token CSRF).
// Las lecturas (GET) se guardan en memoria 2 minutos: cambiar de sección es
// instantáneo. Cualquier cambio (POST/PUT/DELETE) borra esa memoria para que
// lo siguiente que se lea venga actualizado del servidor.
// ============================================================
const AdminApi = (() => {
  const BASE = "../api/";
  const TTL = 2 * 60 * 1000;
  const cache = new Map();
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
    // Sin sesión → a iniciar sesión (excepto el propio login, que muestra "contraseña incorrecta")
    if (res.status === 401 && path !== "auth/login") {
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

  // Lectura con memoria: devuelve lo guardado si aún es reciente
  function get(path, { fresh = false } = {}) {
    const hit = cache.get(path);
    if (!fresh && hit && Date.now() - hit.at < TTL) return hit.promise;
    const promise = request("GET", path).catch((e) => {
      cache.delete(path);
      throw e;
    });
    cache.set(path, { at: Date.now(), promise });
    return promise;
  }
  const write = (method) => async (path, body) => {
    try {
      return await request(method, path, body);
    } finally {
      cache.clear();
    }
  };

  return {
    setCsrf: (t) => (csrf = t),
    get,
    // Precarga en segundo plano (no falla si algo no se puede leer)
    prefetch: (paths) => paths.forEach((p) => get(p).catch(() => {})),
    isCached: (path) => cache.has(path),
    post: write("POST"),
    put: write("PUT"),
    del: write("DELETE"),
  };
})();
