'use strict';
/* ============================================================
   SHOP — home, category and search results; search suggestions
   ============================================================ */
const view = { sort: 'hot' };
const fold = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const haystack = (p) => fold(`${pname(p)} ${LANGS.en.names[p.id] || ''} ${cname(p.category)} ${LANGS.en.cats[p.category]} ${p.desc || ''}`);
/** Products matching every word of the query, best name matches first. */
function searchProducts(q, list = Catalog.visible()) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.map((p) => {
    const hay = haystack(p), name = fold(pname(p));
    if (!words.every((w) => hay.includes(w))) return null;
    return { p, score: words.reduce((s, w) => s + (name.startsWith(w) ? 3 : name.includes(w) ? 2 : 0), 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.p);
}
const SORTS = {
  hot: (a, b) => (b.reviews || 0) - (a.reviews || 0),
  newest: (a, b) => (b.created || 0) - (a.created || 0) || Catalog.list.indexOf(b) - Catalog.list.indexOf(a),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  rated: (a, b) => b.rating - a.rating,
};
const onSale = () => Catalog.visible().filter((p) => off(p));

function shopView({ cat = null, q = '' } = {}) {
  const home = !cat && !q;
  let list = cat ? Catalog.visible().filter((p) => p.category === cat) : Catalog.visible();
  list = q ? searchProducts(q, list) : [...list].sort(SORTS[view.sort]);
  if (q && view.sort !== 'hot') list.sort(SORTS[view.sort]);
  const title = q ? t('resultsFor', { q: esc(q) }) : cat ? cname(cat) : t('browse');
  return `${home ? hero() : ''}
  <nav class="cats wrap" aria-label="${t('productsLabel')}">${['all', ...CATS].map((c) => {
    const on = c === 'all' ? !cat && !q : c === cat;
    return `<a class="cat" href="${c === 'all' ? '#/' : `#/c/${c}`}" ${on ? 'aria-current="page"' : ''}><span class="cat__ic">${icon(c)}</span><span>${c === 'all' ? t('all') : cname(c)}</span></a>`;
  }).join('')}</nav>
  ${home && onSale().length ? deals() : ''}
  <section class="wrap listing" id="products" aria-labelledby="list-title">
    <header class="listing__head"><div><h2 id="list-title">${title}</h2><p class="muted">${t('items', { n: num(list.length) })}</p></div>
      ${q ? `<a class="chip" href="#/">${icon('close')}${t('clear')}</a>` : ''}</header>
    <div class="sorts" role="group" aria-label="${t('sort')}">${Object.keys(SORTS).map((s) => `<button type="button" class="chip" data-a="sort" data-v="${s}" aria-pressed="${view.sort === s}">${t(s)}</button>`).join('')}</div>
    ${list.length ? `<ul class="grid">${list.map(card).join('')}</ul>` : emptyState('search', t('none'))}
  </section>`;
}
let slide = 0;
function hero() {
  const used = new Set();
  const take = (list) => list.filter((p) => !used.has(p.id)).slice(0, 3).map((p) => (used.add(p.id), p));
  const sale = take(onSale().sort((a, b) => off(b) - off(a)));
  const pool = Catalog.visible().sort(SORTS.hot);
  const pics = (list) => list.map((p, i) => `<a href="#/p/${encodeURIComponent(p.id)}" class="hero__pic" style="--n:${i}" tabindex="-1" aria-hidden="true">${picture(p.images[0], '', '', true)}${off(p) ? `<b><span dir="ltr">−${off(p)}%</span></b>` : ''}</a>`).join('');
  const go = (to, key = 'browse') => `<div class="hero__cta"><a class="btn" href="#${to}" data-a="jump" data-to="${to}">${t(key)}</a></div>`;
  const slides = [
    sale.length && ['night', `<h1 class="shine">${t('bf')}</h1><p>${t('dealsSub')}</p>${go('deals', 'deals')}`, pics(sale)],
    ['hot', `<h2>${t('slideShip', { a: money(CONFIG.freeShippingThreshold) })}</h2>${go('products')}`, pics(take(pool))],
    ['sand', `<h2>${t('heroTitle')}</h2><p>${t('heroSub')}</p>${go('products')}`, pics(take(pool))],
  ].filter(Boolean);
  slide = Math.min(slide, slides.length - 1);
  const dir = document.dir === 'rtl' ? 100 : -100;
  return `<section class="hero wrap" aria-roledescription="carousel" aria-label="${t('bf')}">
    <div class="hero__window"><div class="hero__track" style="translate:${dir * slide}% 0">${slides.map(([theme, text, art], n) => `<div class="hero__slide hero__slide--${theme}" ${n !== slide ? 'inert' : ''}><div class="hero__text">${text}</div><div class="hero__art">${art}</div></div>`).join('')}</div></div>
    ${slides.length > 1 ? `<div class="hdots">${slides.map((_, i) => `<button type="button" data-a="slide" data-i="${i}" aria-label="${i + 1} / ${slides.length}" aria-current="${i === slide}"></button>`).join('')}</div>` : ''}</section>`;
}
function showSlide(i) {
  const track = $('.hero__track');
  if (!track) return;
  slide = (i + track.children.length) % track.children.length;
  track.style.translate = `${(document.dir === 'rtl' ? 100 : -100) * slide}% 0`;
  [...track.children].forEach((c, n) => { c.inert = n !== slide; });
  $$('.hdots button').forEach((b, n) => b.setAttribute('aria-current', n === slide));
}
ACTIONS.slide = (el) => showSlide(+el.dataset.i);
setInterval(() => { const h = $('.hero'); if (h && !calm() && !h.matches(':hover, :focus-within') && !document.hidden) showSlide(slide + 1); }, 6000);
ACTIONS.sort = (el) => { view.sort = el.dataset.v; render(); };
const deals = () => `<section class="wrap deals reveal" id="deals" aria-labelledby="deals-title">
  <header class="deals__head"><div><h2 id="deals-title">${icon('tag')}${t('deals')}</h2><p class="muted">${t('dealsSub')}</p></div>
    <div class="deals__nav"><button type="button" class="iconbtn" data-a="rail" data-dir="-1" aria-label="${t('back')}">${icon('prev')}</button><button type="button" class="iconbtn" data-a="rail" data-dir="1" aria-label="${t('browse')}">${icon('next')}</button></div></header>
  <ul class="rail" id="rail">${onSale().map(card).join('')}</ul></section>`;
ACTIONS.rail = (el) => {
  const r = $('#rail');
  r.scrollBy({ left: el.dataset.dir * r.clientWidth * 0.8 * (document.dir === 'rtl' ? -1 : 1), behavior: calm() ? 'instant' : 'smooth' });
};
ACTIONS.jump = (el, e) => { e.preventDefault(); document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' }); };

/* ── Search box with suggestions (ARIA combobox) ── */
let active = -1;
function suggestions() {
  const q = $('#q').value.trim();
  const box = $('#suggest');
  if (!q) {
    const pop = ['keyboard', 'hoodie', 'bonsai', 'tent', 'instant-camera'].map(byId).filter(Boolean).map(pname);
    const recent = Store.state.recent;
    box.innerHTML = `${recent.length ? `<p class="suggest__label">${icon('search')}${t('searchBtn')}</p><div class="suggest__chips">${recent.map((s) => `<button type="button" class="chip" data-a="search-for" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
      <p class="suggest__label">${t('popularSearches')}</p><div class="suggest__chips">${pop.map((s) => `<button type="button" class="chip" data-a="search-for" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  } else {
    const hits = searchProducts(q).slice(0, 6);
    const mark = (s) => { const i = fold(s).indexOf(fold(q)); return i < 0 ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`; };
    box.innerHTML = hits.length ? `<p class="suggest__label">${t('productsLabel')}</p>${hits.map((p, i) => `<a id="opt-${i}" role="option" aria-selected="false" class="suggest__item" href="#/p/${encodeURIComponent(p.id)}" data-a="pick-suggest">
        ${picture(p.images[0], '')}<span><b>${mark(pname(p))}</b><small>${cname(p.category)}</small></span>${price(p)}</a>`).join('')}
      <button type="submit" class="suggest__all">${icon('search')}${t('resultsFor', { q: esc(q) })}</button>` : `<p class="suggest__none">${t('none')}</p>`;
  }
  active = -1;
  box.hidden = false;
  $('#q').setAttribute('aria-expanded', 'true');
  $('#q').removeAttribute('aria-activedescendant');
}
function closeSuggest() { $('#suggest').hidden = true; $('#q').setAttribute('aria-expanded', 'false'); }
function runSearch(q) {
  q = q.trim();
  closeSuggest();
  $('#q').blur();
  if (!q) return;
  Store.state.recent = [q, ...Store.state.recent.filter((x) => x !== q)].slice(0, 5);
  Store.commit();
  location.hash = `#/s/${encodeURIComponent(q)}`;
}
ACTIONS['search-for'] = (el) => { $('#q').value = el.dataset.q; runSearch(el.dataset.q); };
ACTIONS['pick-suggest'] = () => closeSuggest();
ACTIONS['focus-search'] = () => { scrollTo({ top: 0, behavior: 'instant' }); $('#q').focus(); };
function suggestKeys(e) {
  const opts = $$('#suggest [role="option"]');
  if (e.key === 'Escape') { closeSuggest(); return; }
  if (!opts.length || !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
  if (e.key === 'Enter') { if (active >= 0) { e.preventDefault(); opts[active].click(); } return; }
  e.preventDefault();
  // cycles through the options and back to the text box (-1)
  const n = opts.length;
  active = e.key === 'ArrowDown' ? (active + 1 >= n ? -1 : active + 1) : (active - 1 < -1 ? n - 1 : active - 1);
  opts.forEach((o, i) => o.setAttribute('aria-selected', i === active));
  if (active >= 0) { $('#q').setAttribute('aria-activedescendant', opts[active].id); opts[active].scrollIntoView({ block: 'nearest' }); } else $('#q').removeAttribute('aria-activedescendant');
}

/* ============================================================
   PRODUCT PAGE
   ============================================================ */
let pdp = null; // { id, size, qty, error }
function productView(p) {
  if (pdp?.id !== p.id) pdp = { id: p.id, size: null, qty: 1, error: false };
  const left = p.stock - Store.inCart(p.id);
  pdp.qty = Math.max(1, Math.min(pdp.qty, Math.max(left, 1)));
  const related = Catalog.visible().filter((x) => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category) || (b.reviews || 0) - (a.reviews || 0)).slice(0, 4);
  const stock = p.stock <= 0 ? `<span class="stock stock--out">${t('outStock')}</span>` : p.stock <= 5 ? `<span class="stock stock--low">${t('lowStock', { n: num(p.stock) })}</span>` : `<span class="stock">${icon('check')}${t('inStock')}</span>`;
  return `<nav class="crumbs wrap" aria-label="breadcrumb"><a href="#/">${t('shop')}</a>${icon('next')}<a href="#/c/${p.category}">${cname(p.category)}</a></nav>
  <article class="wrap pdp" data-key="pdp-${esc(p.id)}">
    <div class="gallery">
      ${p.images.length > 1 ? `<div class="gallery__thumbs">${p.images.map((src, i) => `<button type="button" data-a="shot" data-i="${i}" aria-label="${i + 1} / ${p.images.length}" ${i === 0 ? 'aria-current="true"' : ''}>${picture(src, '')}</button>`).join('')}</div>` : ''}
      <div class="gallery__track" id="track" tabindex="0" aria-label="${esc(pname(p))}">${p.images.map((src, i) => `<div class="gallery__slide">${picture(src, `${pname(p)} ${i + 1}`, '', i === 0)}</div>`).join('')}</div>
      ${off(p) ? `<span class="badge badge--lg"><span dir="ltr">−${off(p)}%</span></span>` : ''}
    </div>
    <div class="pdp__info">
      <p class="eyebrow">${cname(p.category)}${off(p) ? ` · <span class="bf">${t('bf')}</span>` : ''}</p>
      <h1>${esc(pname(p))}</h1>
      ${p.reviews ? `<p class="pdp__rating">${stars(p.rating)}<span>${num(p.rating)}</span><span class="muted">· ${t('reviews', { n: num(p.reviews) })}</span></p>` : ''}
      <p class="pdp__price">${price(p, 'price--lg')}</p>
      ${stock}
      ${p.sizes?.length ? `<fieldset class="sizes"><legend>${t('size')}</legend><div>${p.sizes.map((s) => `<label><input type="radio" name="size" data-size value="${esc(s)}" ${s === pdp.size ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>${pdp.error ? `<p class="error" role="alert">${t('chooseSize')}</p>` : ''}</fieldset>` : ''}
      <div class="buy">${stepper(pdp.qty, 'pdp', 'pdp-dec', 'pdp-inc', left)}
        <button type="button" class="btn btn--grow pulse" data-a="pdp-add" ${left <= 0 ? 'disabled' : ''}>${icon('bag')}${left <= 0 ? (p.stock <= 0 ? t('outStock') : t('maxStock')) : t('add')}</button>${heart(p, 'heart--box')}</div>
      <button type="button" class="btn btn--ghost btn--wide" data-a="buy-now" ${left <= 0 ? 'disabled' : ''}>${t('buyNow')}</button>
      <ul class="perks"><li>${icon('truck')}<span>${t('shipNote')} · ${t('slideShip', { a: money(CONFIG.freeShippingThreshold) })}</span></li><li>${icon('returns')}<span>${t('returns')}</span></li><li>${icon('lock')}<span>${t('secure')}</span></li></ul>
      ${p.desc ? `<section class="about"><h2>${t('desc')}</h2><p>${esc(p.desc)}</p></section>` : ''}
      <button type="button" class="linkbtn" data-a="share">${icon('share')}${t('share')}</button>
    </div></article>
  <section class="wrap related"><h2>${t('related')}</h2><ul class="grid grid--4">${related.map(card).join('')}</ul></section>`;
}
function renderProduct() {
  const p = byId(pdp?.id);
  if (!p || !location.hash.startsWith('#/p/')) return;
  morph($('#main'), productView(p));
}
ACTIONS.shot = (el) => {
  const slide = $('#track').children[+el.dataset.i];
  $('#track').scrollTo({ left: slide.offsetLeft, behavior: calm() ? 'instant' : 'smooth' });
};
function syncThumbs() {
  const track = $('#track');
  if (!track) return;
  const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
  $$('.gallery__thumbs button').forEach((b, n) => b.toggleAttribute('aria-current', n === i));
}
ACTIONS['pdp-dec'] = () => { pdp.qty--; renderProduct(); };
ACTIONS['pdp-inc'] = () => { pdp.qty++; renderProduct(); };
function pdpReady() {
  const p = byId(pdp.id);
  if (p.sizes?.length && !pdp.size) {
    pdp.error = true; renderProduct(); replay($('.sizes'), 'shake'); $('input[name="size"]').focus();
    return null;
  }
  return p;
}
ACTIONS['pdp-add'] = () => { const p = pdpReady(); if (p) addToCart(p, pdp.size, pdp.qty, $('#track img')); };
ACTIONS['buy-now'] = () => {
  const p = pdpReady();
  if (!p) return;
  if (Store.add(p.id, pdp.size, pdp.qty) || Store.inCart(p.id)) location.hash = '#/checkout';
};
ACTIONS.share = async () => {
  try { await navigator.clipboard.writeText(location.href); toast(t('copied')); } catch { toast(location.href); }
};
