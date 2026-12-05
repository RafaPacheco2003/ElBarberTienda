// Ayudas compartidas por las páginas del panel
const badge = (v, on = "Visible", off = "Oculto") => (v ? `<span class="pill on">${on}</span>` : `<span class="pill off">${off}</span>`);
const thumb = (url) => (url ? `<img class="th" src="${esc(img(url))}" alt="" loading="lazy">` : '<span class="th ph-img"></span>');
const priceText = (n) => (n == null ? '<span class="pill warn">Consultar</span>' : `<b>${money(n)}</b>`);
const numOrNull = (v) => (v === "" || v == null ? null : +v);
