'use strict';
/* ============================================================
   SHOP — the only page: banner, categories, flash deals, grid
   ============================================================ */
const view = { cat: 'all', sort: 'hot', query: '', cheap: false };
const CHEAP = 10; // USD

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function results() {
  const q = fold(view.query.trim());
  const order = {
    hot: (a, b) => b.sold - a.sold, newest: (a, b) => b.i - a.i,
    low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rated: (a, b) => b.rating - a.rating,
  };
  return products.filter((p) => (view.cat === 'all' || p.category === view.cat)
    && (!view.cheap || p.price < CHEAP)
    // matches the shown language or English
    && (!q || fold(`${pname(p)} ${LANGS.en.names[p.i]} ${cname(p.category)}`).includes(q))).sort(order[view.sort]);
}

const countdown = () => `<span class="countdown" data-cd dir="ltr" role="timer"></span>`;
function hero() {
  const pics = (ids) => ids.map((id, i) => `<a href="#/p/${id}" class="hero__pic" style="--n:${i}" tabindex="-1">${img(byId(id).image, pname(byId(id)), '', true)}<b>-${byId(id).off}%</b></a>`).join('');
  const maxOff = num(Math.max(...products.map((p) => p.off)));
  const slides = [
    ['night', `<h1 class="shine">${t('bf')}</h1><p>${t('bfSub', { n: maxOff })}</p><p class="hero__clock">${t('ends')} ${countdown()}</p><button type="button" class="btn btn--gold" data-a="jump" data-k="shopnow">${t('shopNow')}</button>`, pics(['smartwatch', 'air-fryer', 'cross-flannel'])],
    ['hot', `<h2>${t('slideShip', { a: money(CONFIG.freeShippingThreshold) })}</h2><button type="button" class="btn btn--gold" data-a="jump" data-k="shopnow2">${t('shopNow')}</button>`, pics(['backpack', 'boots', 'sunglasses'])],
    ['jade', `<h2>${t('slideSpin')}</h2><button type="button" class="btn btn--gold" data-a="open-spin" data-k="herospin">${t('spin')}</button>`, pics(['mug', 'drawing-tablet', 'helmet'])],
  ];
  return `<section class="hero wrap" aria-roledescription="carousel">
    <div class="hero__window"><div class="hero__track">${slides.map(([theme, text, art]) => `<div class="hero__slide hero__slide--${theme}"><div class="hero__text">${text}</div><div class="hero__art">${art}</div></div>`).join('')}</div></div>
    <div class="dots">${slides.map((_, i) => `<button type="button" data-a="slide" data-i="${i}" data-k="dot-${i}" aria-label="${i + 1}"></button>`).join('')}</div></section>`;
}
const categories = () => `<div class="cats wrap" role="group">${['all', ...CATS].map((c, i) => `<button type="button" class="cat reveal" style="--i:${i}" data-a="cat" data-v="${c}" data-k="cat-${c}" aria-pressed="${view.cat === c}"><span>${deco(CAT_ART[c])}</span>${c === 'all' ? t('all') : cname(c)}</button>`).join('')}</div>`;
const flash = () => `<section class="flash wrap reveal"><header><h2>${deco('fire', 'flicker')} ${t('flash')}</h2><p>${t('ends')} ${countdown()}</p></header>
  <ul>${[...products].sort((a, b) => b.claimed - a.claimed).slice(0, 8).map((p) => `<li><a href="#/p/${p.id}">${media(p)}<span class="off">-${p.off}%</span><b>${money(p.price)}</b>
    <span class="claim" style="--p:${p.claimed}%"><i></i><span>${t('claimed', { n: num(p.claimed) })}</span></span><span class="sr">${esc(pname(p))}</span></a></li>`).join('')}</ul></section>`;

const sortBar = () => `<div class="sortbar wrap" id="deals">
  <div>${['hot', 'newest', 'low', 'high', 'rated'].map((s) => `<button type="button" class="chip" data-a="sort" data-v="${s}" data-k="sort-${s}" aria-pressed="${view.sort === s}">${t(s)}</button>`).join('')}
  <button type="button" class="chip chip--cheap" data-a="cheap" data-k="cheap" aria-pressed="${view.cheap}">${t('under', { a: money(CHEAP) })}</button></div>
  <p id="count" aria-live="polite"></p></div>`;

const shopView = () => `${hero()}${categories()}${flash()}${sortBar()}<section class="wrap" id="results"></section>`;
function renderResults() {
  const area = $('#results');
  if (!area) return;
  const list = results();
  $('#count').textContent = t('items', { n: num(list.length) });
  swap(area, list.length ? `<ul class="grid">${list.map(card).join('')}</ul>` : emptyState('shopping_bags', t('none')));
  reveal();
}
function press(group, el) { $$(`[data-a="${group}"]`).forEach((b) => b.setAttribute('aria-pressed', b === el)); }
ACTIONS.cat = (el) => { view.cat = el.dataset.v; press('cat', el); renderResults(); };
ACTIONS.sort = (el) => { view.sort = el.dataset.v; press('sort', el); renderResults(); };
ACTIONS.cheap = (el) => { view.cheap = !view.cheap; el.setAttribute('aria-pressed', view.cheap); renderResults(); };
ACTIONS.jump = () => $('#deals').scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' });

/* ============================================================
   PRODUCT
   ============================================================ */
let pdp = null; // { id, size, qty, error }
function productView(p) {
  if (pdp?.id !== p.id) pdp = { id: p.id, size: null, qty: 1, error: false };
  const left = p.stock - Store.inCart(p.id);
  pdp.qty = Math.max(1, Math.min(pdp.qty, left));
  const related = products.filter((x) => x !== p).sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.sold - a.sold).slice(0, 5);
  return `<article class="wrap pdp">
    <div class="gallery"><a class="back iconbtn" href="#/" aria-label="${t('back')}">${icon('back')}</a>
      <div class="gallery__track" id="track">${p.gallery.map((src, i) => `<span class="media">${img(src, pname(p), '', i === 0)}</span>`).join('')}</div>
      ${p.gallery.length > 1 ? `<div class="gallery__thumbs">${p.gallery.map((src, i) => `<button type="button" data-a="shot" data-i="${i}" data-k="shot-${i}" aria-label="${i + 1}"><span class="media">${img(src, '')}</span></button>`).join('')}</div>` : ''}</div>
    <div class="pdp__info">
      <div class="dealstrip"><span>${t('bf')} −${p.off}%</span>${countdown()}</div>
      <p class="pdp__price">${price(p)}</p>
      <h1>${esc(pname(p))}</h1>
      <p class="card__meta">${icon('star')} ${num(p.rating)} · ${sold(p)} · ${cname(p.category)}</p>
      <p class="claim claim--wide" style="--p:${p.claimed}%"><i></i><span>${t('claimed', { n: num(p.claimed) })}</span></p>
      <p>${blurb(p.category)}</p>
      ${p.sizes ? `<fieldset><legend>${t('size')}</legend><div class="sizes">${p.sizes.map((s) => `<label><input type="radio" name="size" data-size data-k="size-${s}" value="${s}" ${s === pdp.size ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div>${pdp.error ? `<p class="error" role="alert">${t('chooseSize')}</p>` : ''}</fieldset>` : ''}
      <p class="ship">🚚 ${t('shipNote')} · ${t('slideShip', { a: money(CONFIG.freeShippingThreshold) })}</p>
      <div class="buy">${stepper(pdp.qty, 'pdp', 'pdp-dec', 'pdp-inc', left)}<button type="button" class="btn btn--big grow ${left > 0 ? 'pulse' : ''}" data-a="pdp-add" data-k="pdp-add" ${left <= 0 ? 'disabled' : ''}>${left <= 0 ? t('maxStock') : t('add')}</button>${heart(p)}</div>
    </div></article>
    <section class="wrap related"><h2>${t('related')}</h2><ul class="grid">${related.map(card).join('')}</ul></section>`;
}
function renderProduct() {
  const p = byId(pdp?.id);
  if (!p || !location.hash.startsWith('#/p/')) return;
  const left = $('#track').scrollLeft;
  swap($('#main'), productView(p));
  $('#track').scrollLeft = left;
  $$('.reveal').forEach((el) => el.classList.add('in'));
  tick();
}
ACTIONS.shot = (el) => $('#track').children[+el.dataset.i].scrollIntoView({ block: 'nearest', inline: 'start', behavior: calm() ? 'instant' : 'smooth' });
ACTIONS['pdp-dec'] = () => { pdp.qty--; renderProduct(); };
ACTIONS['pdp-inc'] = () => { pdp.qty++; renderProduct(); };
ACTIONS['pdp-add'] = () => {
  const p = byId(pdp.id);
  if (p.sizes && !pdp.size) { pdp.error = true; renderProduct(); replay($('.sizes'), 'shake'); $('input[name="size"]').focus(); return; }
  addToCart(p, pdp.size, pdp.qty, $('#track img'));
};
