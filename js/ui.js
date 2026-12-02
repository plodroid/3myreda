'use strict';
/* ============================================================
   SHARED UI — helpers, icons, media, cards, toasts, chrome
   ============================================================ */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Click handlers, looked up by data-a="name". */
const ACTIONS = {};

const PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
  heart: '<path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 7-6.9l.4.4.4-.4a4.9 4.9 0 0 1 7 6.9z"/>',
  bag: '<path d="M5 8h14l-1 12.5H6zM9 10V6.5a3 3 0 0 1 6 0V10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  star: '<path d="m12 4 2.4 5 5.4.7-4 3.800 1 5.400L12 16.3 7.2 18.9l1-5.400-4-3.800 5.4-.7z"/>',
  lock: '<path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3"/>',
  check: '<path d="m5 12.5 4.500 4.500L19 7.500"/>',
};
const wordmark = () => { const [first, ...rest] = CONFIG.storeName.split(' '); return `${esc(first)} <em>${esc(rest.join(' '))}</em>`; };
const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;

/** Re-render a container while keeping keyboard focus on the same control. */
function swap(el, html) {
  const k = el.contains(document.activeElement) && document.activeElement.dataset.k;
  el.innerHTML = html;
  if (!k) return;
  const next = $(`[data-k="${CSS.escape(k)}"]`, el);
  (next && !next.disabled ? next : $('button:not([disabled]), a[href]', el))?.focus({ preventScroll: true });
}

/* ── Media: CSS placeholder underneath, photo on top. A failed photo removes itself. ── */
const placeholder = (p, c) =>
  `<span class="ph" style="--ph:${c.hex}" aria-hidden="true"><b>${esc((loc(p.name).match(/(?<![\p{L}\p{N}])\p{L}/gu) || []).slice(0, 2).join('').toUpperCase())}</b><small>${esc(CONFIG.storeName)}</small></span>`;
const img = (src, alt, cls = '', eager = false) =>
  src ? `<img class="${cls}" src="${src}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">` : '';
function media(p, c = p.colors[0], { hover = false } = {}) {
  const name = loc(p.name);
  const im = c.images;
  return `<span class="media"${im ? '' : ` role="img" aria-label="${esc(name)}"`}>${placeholder(p, c)}${img(im?.frontImage, t('alt.front', { name }))}${hover ? img(im?.hoverImage, '', 'media__hover') : ''}</span>`;
}

const price = (p) => `<span class="price">${money(p.price)}${p.compareAtPrice ? ` <s aria-label="${esc(t('product.was', { price: money(p.compareAtPrice) }))}">${money(p.compareAtPrice)}</s>` : ''}</span>`;
const badge = (p) => (p.stock === 0 ? `<span class="badge">${t('product.soldOut')}</span>` : p.badge ? `<span class="badge badge--${p.badge}">${esc(loc(BADGES[p.badge]))}</span>` : '');
function heart(p, cls = 'heart') {
  const on = Store.state.wish.includes(p.id);
  return `<button type="button" class="${cls}" data-a="wish" data-id="${p.id}" data-k="wish-${p.id}-${cls}" aria-pressed="${on}" aria-label="${esc(`${t(on ? 'product.wishRemove' : 'product.wishAdd')}: ${loc(p.name)}`)}">${icon('heart')}</button>`;
}
const card = (p, i = 0) => `<li class="card" style="--i:${i}">
  <a href="#/product/${p.slug}" class="card__link">${media(p, p.colors[0], { hover: true })}
    <span class="card__info"><span class="label">${esc(loc(CATEGORIES[p.category]))}</span><span class="card__name">${esc(loc(p.name))}</span>${price(p)}</span></a>
  ${badge(p)}${heart(p)}</li>`;
const stepper = (value, key, dec, inc, max) => `<span class="stepper">
  <button type="button" data-a="${dec}" data-key="${esc(key)}" data-k="${dec}-${esc(key)}" aria-label="${t('a11y.decrease')}" ${value <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
  <output aria-label="${t('product.qty')}">${num(value)}</output>
  <button type="button" data-a="${inc}" data-key="${esc(key)}" data-k="${inc}-${esc(key)}" aria-label="${t('a11y.increase')}" ${value >= max ? 'disabled' : ''}>${icon('plus')}</button></span>`;
const emptyState = (ic, title, hint, action) => `<div class="empty">${icon(ic)}<h3>${title}</h3>${hint ? `<p>${hint}</p>` : ''}${action}</div>`;

/* ── Toasts ── */
function toast(message, { cartLink = false } = {}) {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>${cartLink ? `<button type="button" class="link" data-a="open-cart">${t('toast.view')}</button>` : ''}<i></i>`;
  box.append(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } // re-promote above open drawers
  $('i', el).addEventListener('animationend', () => { el.remove(); if (!box.children.length) box.hidePopover?.(); });
}

/* ── Dialogs ── */
function openDialog(id) {
  const d = document.getElementById(id);
  $$('dialog[open]').forEach((x) => x !== d && x.close());
  if (!d.open) d.showModal();
}
const dialogHead = (id, title, extra = '') => `<div class="drawer__head"><h2 id="${id}">${title}${extra}</h2><button type="button" class="iconbtn" data-a="close" data-k="close-${id}" aria-label="${t('a11y.close')}">${icon('close')}</button></div>`;
ACTIONS.close = (el) => el.closest('dialog').close();

/* ── Header & footer ── */
const langSwitch = (where) => `<label class="lang">${icon('globe')}<span aria-hidden="true">${lang.toUpperCase()}</span>
  <select data-lang data-k="lang-${where}" aria-label="${t('a11y.language')}">${Object.entries(CONFIG.languages).map(([c, l]) => `<option value="${c}" ${c === lang ? 'selected' : ''} lang="${c}">${new Intl.DisplayNames([l], { type: 'language' }).of(c)}</option>`).join('')}</select></label>`;
const navLinks = () => [['shop', 'nav.shop'], ['objects', 'nav.objects'], ['about', 'nav.about']]
  .map(([r, k]) => `<a href="#/${r}" ${location.hash.startsWith(`#/${r}`) ? 'aria-current="page"' : ''}>${t(k)}</a>`).join('');

function renderHeader() {
  swap($('#header'), `<a class="wordmark" href="#/">${wordmark()}</a>
    <nav class="nav" aria-label="${t('a11y.nav')}">${navLinks()}</nav>
    <div class="header__tools">${langSwitch('top')}
      <button type="button" class="iconbtn" data-a="open-search" data-k="search">${icon('search')}</button>
      <button type="button" class="iconbtn" data-a="open-wish" data-k="wishbtn">${icon('heart')}<span class="count" data-count="wish"></span></button>
      <button type="button" class="iconbtn" data-a="open-cart" data-k="cartbtn">${icon('bag')}<span class="count" data-count="cart"></span></button></div>`);
  $('[data-a="open-search"]').setAttribute('aria-label', t('a11y.search'));
  updateCounts();
}
function updateCounts() {
  for (const [name, n] of [['wish', Store.state.wish.length], ['cart', Store.count()]]) {
    const el = $(`[data-count="${name}"]`);
    if (!el) continue;
    if (el.textContent && el.textContent !== String(n)) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    el.textContent = n;
    el.hidden = !n;
    el.parentElement.setAttribute('aria-label', t(`a11y.${name === 'wish' ? 'wishlist' : 'cart'}`, { n }));
  }
}
function renderFooter() {
  swap($('#footer'), `<div><p class="wordmark">${wordmark()}</p><p>${t('footer.blurb')}</p></div>
    <nav class="footer__nav" aria-label="${t('a11y.nav')}">${navLinks()}</nav>
    <div>${langSwitch('foot')}</div><p class="label footer__demo">${t('footer.demo')}</p>`);
}
