// Ayudas compartidas por las páginas del panel
const yesNo = (v) => (v ? '<span class="pill on">Visible</span>' : '<span class="pill off">Oculto</span>');
const thumb = (url) => (url ? `<img class="th" src="${SITE + esc(url)}" alt="">` : '<img class="th" alt="">');
const priceText = (n) => (n == null ? '<span class="mu">Consultar</span>' : "$" + n.toLocaleString("es-MX"));
const numOrNull = (v) => (v === "" || v == null ? null : +v);
