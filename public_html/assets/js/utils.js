// ============================================================
// UTILS.JS — Ayudas que usan todos los demás scripts.
// ============================================================
// $ = buscar un elemento · money = precio con formato · m0 = precio corto ($150)
const $ = (s) => document.querySelector(s),
  money = (n) => "$" + n.toLocaleString("es-MX") + " MXN",
  m0 = (x) => "$" + x.toLocaleString("es-MX");
// Escapa texto que viene de la base de datos antes de ponerlo en el HTML
const esc = (t) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const escH = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
