'use strict';
/* ============================================================
   SHARED UI — helpers, icons, cards, toasts, header, tab bar
   ============================================================ */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Click handlers, looked up by data-a="name". */
const ACTIONS = {};

const PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
  heart: '<path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 7-6.9l.4.4.4-.4a4.9 4.9 0 0 1 7 6.9z"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10.6L21 7H6.4"/><circle cx="9" cy="19.500" r="1.4"/><circle cx="17" cy="19.500" r="1.4"/>',
  shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/>',
  gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7.500 3 10 3s2 4 2 4 0-4 2-4 1 4-2 4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1.100 5.800L12 16.800l-5.300 2.800 1.100-5.800-4.300-4.100 5.900-.8z"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
};
const icon = (n) => `<svg class="icon icon--${n}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const deco = (n, cls = '') => `<img class="deco ${cls}" src="assets/deco/${n}.webp" alt="" aria-hidden="true" onerror="this.remove()">`;

/** Re-render a container while keeping keyboard focus on the same control. */
function swap(el, html) {
  const k = el.contains(document.activeElement) && document.activeElement.dataset.k;
  el.innerHTML = html;
  if (!k) return;
  const next = $(`[data-k="${CSS.escape(k)}"]`, el);
  (next && !next.disabled ? next : $('button:not([disabled]), a[href]', el))?.focus({ preventScroll: true });
}

/* A failed photo removes itself, leaving the gradient tile behind. */
const img = (src, alt, cls = '', eager = false) =>
  `<img class="${cls}" src="${src}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">`;
const media = (p, hover = false) => `<span class="media">${img(p.image, pname(p))}${hover && p.hover ? img(p.hover, '', 'media__hover') : ''}</span>`;

const price = (p) => `<span class="price"><b>${money(p.price)}</b><s>${money(p.was)}</s></span>`;
const sold = (p) => t('sold', { n: num(p.sold, { notation: 'compact' }) });
function heart(p) {
  const on = Store.state.wish.includes(p.id);
  return `<button type="button" class="heart" data-a="wish" data-id="${p.id}" data-k="wish-${p.id}" aria-pressed="${on}" aria-label="${esc(`${t('save')}: ${pname(p)}`)}">${icon('heart')}</button>`;
}
const card = (p, i = 0) => `<li class="card reveal" style="--i:${i % 8}">
  <a href="#/p/${p.id}" class="card__link">${media(p, true)}<span class="off">-${p.off}%</span>${p.sold > 20000 ? '<span class="hot" aria-hidden="true">HOT</span>' : ''}
    <span class="card__name">${esc(pname(p))}</span>
    <span class="card__meta">${icon('star')} ${num(p.rating)} · ${sold(p)}</span>${price(p)}</a>
  ${heart(p)}
  <button type="button" class="quick" data-a="quick" data-id="${p.id}" data-k="quick-${p.id}" aria-label="${esc(`${t('add')}: ${pname(p)}`)}">${icon('cart')}${icon('plus')}</button></li>`;
const stepper = (value, key, dec, inc, max) => `<span class="stepper">
  <button type="button" data-a="${dec}" data-key="${esc(key)}" data-k="${dec}-${esc(key)}" aria-label="${t('qty')} −" ${value <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
  <output aria-label="${t('qty')}">${num(value)}</output>
  <button type="button" data-a="${inc}" data-key="${esc(key)}" data-k="${inc}-${esc(key)}" aria-label="${t('qty')} +" ${value >= max ? 'disabled' : ''}>${icon('plus')}</button></span>`;
const emptyState = (art, title, action = '') => `<div class="empty">${deco(art, 'float')}<h3>${title}</h3>${action}</div>`;
const keepShopping = (attr = '') => `<a class="btn" href="#/" ${attr}>${t('keep')}</a>`;

/* ── Toasts ── */
function toast(message, cartLink = false) {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>${cartLink ? `<button type="button" data-a="open-cart">${t('cart')}</button>` : ''}<i></i>`;
  box.append(el);
  while (box.children.length > 2) box.firstElementChild.remove();
  if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); }
  $('i', el).addEventListener('animationend', () => { el.remove(); if (!box.children.length) box.hidePopover?.(); });
}

/* ── Dialogs ── */
function openDialog(id) {
  const d = document.getElementById(id);
  $$('dialog[open]').forEach((x) => x !== d && x.close());
  if (!d.open) d.showModal();
}
const dialogHead = (id, title) => `<div class="drawer__head"><h2 id="${id}">${title}</h2><button type="button" class="iconbtn" data-a="close" data-k="close-${id}" aria-label="${t('close')}">${icon('close')}</button></div>`;
ACTIONS.close = (el) => el.closest('dialog').close();

/* ── Header, ticker, bottom tab bar ── */
const selector = (name, label, value, options) => `<label class="select"><span aria-hidden="true">${esc(value.toUpperCase())}</span><select data-${name} data-k="${name}" aria-label="${label}">${options.map(([v, text]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`;
const navButton = (action, ic, label, count) => `<button type="button" class="iconbtn" data-a="${action}" data-k="${action}-${count || ic}" ${count ? `data-nav="${count}"` : ''}>${icon(ic)}<span class="iconbtn__label">${label}</span>${count ? `<span class="count" data-count="${count}" hidden></span>` : ''}</button>`;

function renderHeader() {
  const line = [`★ ${t('bf')}`, t('bfSub', { n: num(Math.max(...products.map((p) => p.off))) }), t('slideShip', { a: money(CONFIG.freeShippingThreshold) }), `★ ${t('slideSpin')}`].map((s) => `<span>${s}</span>`).join('');
  swap($('#header'), `<div class="ticker" aria-hidden="true"><div>${line}${line}</div></div>
    <div class="header__row wrap">
      <a class="logo" href="#/"><span class="logo__mark" aria-hidden="true">R</span><b>${CONFIG.storeName}</b></a>
      <label class="searchbar">${icon('search')}<input type="search" id="q" data-k="q" value="${esc(view.query)}" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off"></label>
      <div class="header__tools">
        ${selector('lang', t('language'), lang, Object.entries(LANGS).map(([c, l]) => [c, l.label]))}
        ${selector('currency', t('currency'), currency, Object.keys(CONFIG.currencies).map((c) => [c, c]))}
        <span class="desk">${navButton('open-wish', 'heart', t('wish'), 'wish')}${navButton('open-cart', 'cart', t('cart'), 'cart')}</span>
      </div></div>`);
  swap($('#tabbar'), `<a class="iconbtn" href="#/" data-k="tab-shop">${icon('shop')}<span class="iconbtn__label">${t('shop')}</span></a>${navButton('open-spin', 'gift', t('spin'))}${navButton('open-wish', 'heart', t('wish'), 'wish')}${navButton('open-cart', 'cart', t('cart'), 'cart')}`);
  updateCounts();
}
function updateCounts() {
  for (const [name, n] of [['wish', Store.state.wish.length], ['cart', Store.count()]]) {
    $$(`[data-count="${name}"]`).forEach((el) => {
      if (el.textContent && el.textContent !== num(n)) replay(el, 'pop');
      el.textContent = num(n);
      el.hidden = !n;
      el.parentElement.setAttribute('aria-label', `${t(name)} (${num(n)})`);
    });
  }
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
