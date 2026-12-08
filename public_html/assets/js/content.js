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
// Ubicaciones: lista (si hay varias) + mapa de Google Maps
function renderLocations() {
  if (!LOCATIONS.length) return hideSection("ubicacion");
  const route = (l) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([l.name, l.address].filter(Boolean).join(", "))}`;
  const map = (l) =>
    `<iframe src="${esc(l.mapEmbedUrl)}" title="Mapa: ${esc(l.name)}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const pin = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`;
  const card = (l, k) =>
    `<button class="loc-it${k ? "" : " on"}" data-loc="${k}">${pin}<span><b>${esc(l.name)}</b>${l.address ? `<span>${esc(l.address)}</span>` : ""}</span></button>`;
  const one = (l) => `<div class="loc-one">${pin}<span><b>${esc(l.name)}</b>${l.address ? `<span>${esc(l.address)}</span>` : ""}</span></div>`;
  $("#loc").innerHTML =
    `<div class="loc-side"><div class="loc-hd"><small>${LOCATIONS.length > 1 ? "Nuestras sucursales" : "Nuestra tienda"}</small><b>Ven por tus insumos</b><p>Conoce los productos en persona y te asesoramos sin compromiso.</p></div>
      ${LOCATIONS.length > 1 ? `<div class="loc-list">${LOCATIONS.map(card).join("")}</div>` : one(LOCATIONS[0])}
      <div class="loc-acts"><a class="btn" id="locgo" href="${route(LOCATIONS[0])}" target="_blank" rel="noopener">Cómo llegar <i aria-hidden="true">→</i></a><a class="btn ln" id="locwa" target="_blank" rel="noopener">Escríbenos</a></div></div>` +
    `<div class="loc-map" id="locmap">${map(LOCATIONS[0])}</div>`;
  $("#locwa").href = wa(WA_MESSAGE);
  $("#loc").onclick = (e) => {
    const b = e.target.closest("[data-loc]");
    if (!b) return;
    const l = LOCATIONS[+b.dataset.loc];
    document.querySelectorAll(".loc-it").forEach((x) => x.classList.toggle("on", x === b));
    $("#locmap").innerHTML = map(l);
    $("#locgo").href = route(l);
  };
}
function hideSection(id) {
  $("#" + id).style.display = "none";
  document.querySelectorAll(`a[href="#${id}"]`).forEach((a) => (a.style.display = "none"));
}
