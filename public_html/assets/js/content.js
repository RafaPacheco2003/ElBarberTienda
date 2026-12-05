// ============================================================
// CONTENT.JS — Secciones "Nuestros clientes" y "Eventos".
// Datos: tablas client_photos, events, venues y participants.
// ============================================================
function renderClients() {
  $("#refs").innerHTML = CLIENTS.map(
    (c) =>
      `<figure><img src="${esc(c.imageUrl)}" alt="${esc(c.caption || "")}" loading="lazy">${c.caption ? `<figcaption>${esc(c.caption)}</figcaption>` : ""}</figure>`,
  ).join("");
  if (!CLIENTS.length) hideSection("clientes");
}
// Muestra el próximo evento; si no hay, oculta la sección y sus enlaces del menú
function renderEvents() {
  const ev = EVENTS[0];
  if (!ev) return hideSection("eventos");
  const pills = (names) => `<div class="pills">${names.map((n) => `<span>${esc(n)}</span>`).join("")}</div>`;
  const place = [ev.subtitle, ev.city, ev.venue].filter(Boolean).map(esc).join(" · ");
  $("#evg").innerHTML =
    (ev.posterUrl
      ? `<div class="evp"><img src="${esc(ev.posterUrl)}" alt="${esc(`Cartel ${ev.title} ${ev.subtitle || ""}`.trim())}" loading="lazy"></div>`
      : "") +
    `<div class="evi"><small>Eventos donde estaremos</small><h2>${esc(ev.title)}</h2><p class="es">${place}</p>` +
    (ev.guestBarbers.length ? `<h3>Barberos invitados</h3>${pills(ev.guestBarbers)}` : "") +
    (ev.sponsors.length ? `<h3>Con el respaldo de</h3>${pills(ev.sponsors)}` : "") +
    `<a class="btn" id="evwa" href="${wa(ev.whatsappMessage || `Hola, quiero informes del evento ${ev.title}`)}" target="_blank" rel="noopener">Pregunta por el evento</a></div>`;
}
function hideSection(id) {
  $("#" + id).style.display = "none";
  document.querySelectorAll(`a[href="#${id}"]`).forEach((a) => (a.style.display = "none"));
}
