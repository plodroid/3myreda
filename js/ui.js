'use strict';
/* ============================================================
   SHARED UI — helpers, DOM patching, cards, toasts, header
   ============================================================ */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Click handlers, looked up by data-a="name". */
const ACTIONS = {};

/* ── morph: patch `el` to match `html` instead of replacing it, so unchanged
   nodes (and their running animations, focus and scroll) stay untouched.
   Elements with a data-key are matched by key; others by position. ── */
const RUNTIME_CLASSES = ['in'];
function morph(el, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  patchChildren(el, tpl.content);
}
const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-key') : null);
function patchChildren(parent, next) {
  const keyed = new Map();
  for (const n of parent.childNodes) { const k = keyOf(n); if (k) keyed.set(k, n); }
  const wanted = [...next.childNodes];
  wanted.forEach((n, i) => {
    const cur = parent.childNodes[i];
    const k = keyOf(n);
    let match = null;
    if (k) { match = keyed.get(k); keyed.delete(k); if (match && match.nodeName !== n.nodeName) match = null; }
    else if (cur && !keyOf(cur) && cur.nodeType === n.nodeType && cur.nodeName === n.nodeName) match = cur;
    if (match) patchNode(match, n); else match = document.importNode(n, true);
    if (match !== cur) parent.insertBefore(match, cur || null);
  });
  while (parent.childNodes.length > wanted.length) parent.lastChild.remove();
}
function patchNode(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const { name, value } of b.attributes) {
    const v = name === 'class' ? [value, ...RUNTIME_CLASSES.filter((c) => a.classList.contains(c))].join(' ') : value;
    if (a.getAttribute(name) !== v) a.setAttribute(name, v);
  }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && name !== 'style') a.removeAttribute(name);
  if (a.matches('input, textarea, select')) {
    if (a !== document.activeElement && 'value' in a && (b.hasAttribute('value') || a.tagName === 'TEXTAREA')) a.value = a.tagName === 'TEXTAREA' ? b.textContent : b.getAttribute('value');
    if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.hasAttribute('checked');
    if (a.tagName !== 'SELECT') return;
  }
  if (a.hasAttribute('data-static')) return;
  patchChildren(a, b);
}

/* ── Small building blocks ── */
const picture = (src, alt, cls = '', eager = false) =>
  `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.classList.add('broken')">`;
const off = (p) => (p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0);
const price = (p, cls = '') => `<span class="price ${cls}">${off(p) ? `<b class="price__now price__now--sale">${money(p.price)}</b><s>${money(p.was)}</s>` : `<b class="price__now">${money(p.price)}</b>`}</span>`;
const stars = (r) => `<span class="stars" style="--r:${(r / 5) * 100}%" aria-label="${num(r)} / 5"></span>`;
function heart(p, cls = '') {
  const on = Store.state.wish.includes(p.id);
  return `<button type="button" class="heart ${cls}" data-a="wish" data-id="${esc(p.id)}" aria-pressed="${on}" aria-label="${esc(`${t('save')}: ${pname(p)}`)}">${icon('heart')}</button>`;
}
const card = (p, i = 0) => `<li class="card reveal" data-key="${esc(p.id)}" style="--i:${i % 6}">
  <a href="#/p/${encodeURIComponent(p.id)}" class="card__link">
    <span class="media">${picture(p.images[0], pname(p))}${p.images[1] ? picture(p.images[1], '', 'media__alt') : ''}</span>
    <span class="card__body"><span class="card__name">${esc(pname(p))}</span>
    ${p.reviews ? `<span class="card__meta">${stars(p.rating)}<span>(${num(p.reviews)})</span></span>` : ''}${price(p)}</span></a>
  ${off(p) ? `<span class="badge"><span dir="ltr">−${off(p)}%</span></span>` : ''}${heart(p, 'card__heart')}
  <button type="button" class="quick" data-a="quick" data-id="${esc(p.id)}" aria-label="${esc(`${t('add')}: ${pname(p)}`)}">${icon('plus')}</button></li>`;
const stepper = (value, key, dec, inc, max) => `<span class="stepper">
  <button type="button" data-a="${dec}" data-key-ref="${esc(key)}" aria-label="${t('qty')} −" ${value <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
  <output aria-live="polite" aria-label="${t('qty')}">${num(value)}</output>
  <button type="button" data-a="${inc}" data-key-ref="${esc(key)}" aria-label="${t('qty')} +" ${value >= max ? 'disabled' : ''}>${icon('plus')}</button></span>`;
const emptyState = (ic, title, action = '') => `<div class="empty"><span class="empty__icon">${icon(ic)}</span><p>${title}</p>${action}</div>`;
const keepShopping = (attr = '') => `<a class="btn btn--ghost" href="#/" ${attr}>${t('keep')}</a>`;

/* ── Toasts ── */
function toast(message, action = null) {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>${action ? `<button type="button" data-a="${action.a}">${esc(action.label)}</button>` : ''}<i></i>`;
  box.append(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  if (box.showPopover) { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); }
  $('i', el).addEventListener('animationend', () => {
    el.classList.add('out');
    setTimeout(() => { el.remove(); if (!box.children.length) box.hidePopover?.(); }, 200);
  });
}

/* ── Dialogs ── */
function openDialog(id) {
  const d = document.getElementById(id);
  $$('dialog[open]').forEach((x) => x !== d && x.close());
  if (!d.open) d.showModal();
}
const dialogHead = (id, title) => `<header class="sheet__head"><h2 id="${id}">${title}</h2><button type="button" class="iconbtn" data-a="close" aria-label="${t('close')}">${icon('close')}</button></header>`;
ACTIONS.close = (el) => el.closest('dialog').close();

/* ── Header ── */
const countBadge = (name) => `<span class="count" data-count="${name}" hidden></span>`;
function renderHeader() {
  const cur = CONFIG.currencies[currency];
  const user = Store.state.user;
  morph($('#header'), `<div class="header__row wrap">
    <div class="brand"><a class="logo" href="#/" aria-label="${CONFIG.storeName}">${logo()}<span>${CONFIG.storeName}</span></a>
      <a class="studio-link" href="#/studio">${icon('studio')}<span>Studio</span></a></div>
    <form class="search" role="search" data-form="search" data-static>
      <label class="search__box">${icon('search')}
        <input id="q" type="search" name="q" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" spellcheck="false"
          role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list"><kbd class="search__kbd" aria-hidden="true">/</kbd></label>
      <button class="search__go">${t('searchBtn')}</button>
      <div id="suggest" class="suggest" role="listbox" hidden></div></form>
    <div class="tools">
      <button type="button" class="pick" data-a="menu" data-menu="lang" aria-haspopup="true" aria-label="${t('language')}: ${esc(L().label)}">${flag(L().flag)}<span>${lang.toUpperCase()}</span>${icon('down', 'pick__chev')}</button>
      <button type="button" class="pick" data-a="menu" data-menu="currency" aria-haspopup="true" aria-label="${t('currency')}: ${currency}">${flag(cur.flag)}<span>${currency}</span>${icon('down', 'pick__chev')}</button>
      <button type="button" class="iconbtn" data-a="account" aria-label="${user ? esc(t('signedIn', { n: user.name })) : t('signIn')}">${user ? `<span class="avatar">${esc(user.name[0].toUpperCase())}</span>` : icon('user')}</button>
      <button type="button" class="iconbtn desk" data-a="open-wish" data-nav="wish">${icon('heart')}${countBadge('wish')}</button>
      <button type="button" class="iconbtn desk" data-a="open-cart" data-nav="cart">${icon('bag')}${countBadge('cart')}</button>
    </div></div>`);
  // the search form is static (keeps typing state); refresh its translated bits by hand
  const q = $('#q');
  q.placeholder = t('search'); q.setAttribute('aria-label', t('search'));
  $('.search__go').textContent = t('searchBtn');
  morph($('#tabbar'), `<a class="tab" href="#/">${icon('all')}<span>${t('shop')}</span></a>
    <button type="button" class="tab" data-a="focus-search">${icon('search')}<span>${t('searchBtn')}</span></button>
    <button type="button" class="tab" data-a="open-wish" data-nav="wish">${icon('heart')}<span>${t('wish')}</span>${countBadge('wish')}</button>
    <button type="button" class="tab" data-a="open-cart" data-nav="cart">${icon('bag')}<span>${t('cart')}</span>${countBadge('cart')}</button>`);
  morph($('#chat-fab'), `${icon('chat')}<span>${t('chatTitle')}</span>`);
  $('#chat-fab').setAttribute('aria-label', t('chatTitle'));
  $('#foot-note').textContent = t('footer');
  updateCounts();
}
function updateCounts() {
  for (const [name, n] of [['wish', Store.state.wish.length], ['cart', Store.count()]]) {
    $$(`[data-count="${name}"]`).forEach((el) => {
      if (el.textContent && el.textContent !== num(n)) replay(el, 'bump');
      el.textContent = num(n);
      el.hidden = !n;
    });
    $$(`[data-nav="${name}"]`).forEach((b) => b.setAttribute('aria-label', `${t(name)} (${num(n)})`));
  }
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ── Flag menus (language / currency) ── */
ACTIONS.menu = (btn) => {
  const m = $('#menu');
  const which = btn.dataset.menu;
  const items = which === 'lang'
    ? Object.entries(LANGS).map(([c, l]) => [c, flag(l.flag), l.label, c === lang])
    : Object.entries(CONFIG.currencies).map(([c, x]) => [c, flag(x.flag), c, c === currency]);
  m.innerHTML = items.map(([v, f, label, on]) => `<button type="button" role="menuitemradio" aria-checked="${on}" data-a="pick" data-kind="${which}" data-v="${v}">${f}<span>${esc(label)}</span>${on ? icon('check', 'menu__tick') : ''}</button>`).join('');
  m.setAttribute('aria-label', which === 'lang' ? t('language') : t('currency'));
  m.showPopover();
  const r = btn.getBoundingClientRect();
  const w = m.offsetWidth;
  m.style.top = `${r.bottom + 6}px`;
  m.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, document.dir === 'rtl' ? r.left : r.right - w))}px`;
  ($('[aria-checked="true"]', m) || m.firstElementChild).focus();
};
ACTIONS.pick = (el) => {
  $('#menu').hidePopover();
  Store.state[el.dataset.kind === 'lang' ? 'lang' : 'currency'] = el.dataset.v;
  Store.commit();
  renderAll();
};

/* ── Motion helpers (subtle) ── */
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -4% 0px' });
const reveal = () => $$('.reveal:not(.in)').forEach((el) => seen.observe(el));

function flyToCart(source) {
  const target = $$('[data-nav="cart"]').find((b) => b.offsetParent);
  if (!target) return;
  if (calm() || !source) { replay(target, 'nudge'); return; }
  const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
  const size = 56;
  const ghost = document.createElement('img');
  ghost.src = source.currentSrc || source.src;
  ghost.alt = '';
  ghost.className = 'ghost';
  ghost.style.cssText = `left:${a.left + a.width / 2 - size / 2}px;top:${a.top + a.height / 2 - size / 2}px`;
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 0 },
    { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0.12 },
    { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 40}px) scale(.7)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 },
  ], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => { ghost.remove(); replay(target, 'shake'); });
}
