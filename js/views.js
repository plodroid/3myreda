'use strict';
/* ============================================================
   FILTER & SORT STATE
   ============================================================ */
const PRICE_MIN = Math.floor(Math.min(...products.map((p) => p.price)));
const PRICE_MAX = Math.ceil(Math.max(...products.map((p) => p.price)));
const noFilters = () => ({ min: PRICE_MIN, max: PRICE_MAX, cats: new Set(), sizes: new Set(), colors: new Set(), stock: false });
let filters = noFilters();
let sort = 'featured';
let scope = () => true; // which products the current page's grid draws from

const inStockSize = (p, s) => p.stock > 0 && p.sizes?.includes(s) && !p.soldOutSizes?.includes(s);
function results() {
  const f = filters;
  const list = products.filter((p) => scope(p)
    && p.price >= f.min && p.price <= f.max
    && (!f.cats.size || f.cats.has(p.category))
    && (!f.sizes.size || [...f.sizes].some((s) => p.sizes?.includes(s) && !p.soldOutSizes?.includes(s)))
    && (!f.colors.size || p.colors.some((c) => f.colors.has(c.id)))
    && (!f.stock || p.stock > 0));
  const order = {
    featured: (a, b) => b.featured - a.featured,
    priceUp: (a, b) => a.price - b.price,
    priceDown: (a, b) => b.price - a.price,
    newest: (a, b) => b.added.localeCompare(a.added),
    name: (a, b) => loc(a.name).localeCompare(loc(b.name), CONFIG.languages[lang]),
  };
  return list.sort(order[sort]);
}
function chips() {
  const f = filters;
  const out = [];
  if (f.min > PRICE_MIN || f.max < PRICE_MAX) out.push(['price', '', `${money(f.min)} – ${money(f.max)}`]);
  f.cats.forEach((v) => out.push(['cats', v, loc(CATEGORIES[v])]));
  f.sizes.forEach((v) => out.push(['sizes', v, v]));
  f.colors.forEach((v) => out.push(['colors', v, loc(COLORS[v].name)]));
  if (f.stock) out.push(['stock', '', t('filter.inStock')]);
  return out;
}

/** Updates only the grid area, so the filter panel and sort menu stay put. */
function renderResults() {
  const area = $('#results');
  if (!area) return;
  const list = results();
  const c = chips();
  $('#count').textContent = tn('shop.results', list.length);
  $('#filter-badge').textContent = c.length;
  $('#filter-badge').hidden = !c.length;
  swap($('#chips'), c.length ? `${c.map(([g, v, label]) => `<button type="button" class="chip" data-a="unfilter" data-group="${g}" data-value="${v}" data-k="chip-${g}${v}" aria-label="${esc(t('filter.remove', { name: label }))}">${esc(label)} ${icon('close')}</button>`).join('')}<button type="button" class="link" data-a="clear-filters" data-k="clear">${t('filter.clear')}</button>` : '');
  swap(area, list.length ? `<ul class="grid">${list.map(card).join('')}</ul>`
    : emptyState('filter', t('shop.empty'), '', `<button type="button" class="btn" data-a="clear-filters">${t('filter.clearCta')}</button>`));
  const show = $('#filter-show');
  if (show) show.textContent = tn('filter.show', list.length);
}

function renderFilters() {
  const pool = products.filter(scope);
  const uniq = (a) => [...new Set(a)];
  const check = (group, value, label, cls = 'check') => `<label class="${cls}"><input type="checkbox" data-f="${group}" data-k="f-${group}-${value}" value="${value}" ${filters[group].has(value) ? 'checked' : ''}>${label}</label>`;
  const range = (key) => `<input type="range" data-f="${key}" data-k="f-${key}" min="${PRICE_MIN}" max="${PRICE_MAX}" value="${filters[key]}" aria-label="${t(`filter.${key}`)}" aria-valuetext="${money(filters[key])}">`;
  const sizes = uniq(pool.flatMap((p) => p.sizes || []));
  swap($('#filters'), `${dialogHead('filters-title', t('filter.title'))}<div class="drawer__body">
    <fieldset><legend class="label">${t('filter.price')}</legend><p class="range__values" id="range-values"></p><div class="range" id="range">${range('min')}${range('max')}</div></fieldset>
    <fieldset><legend class="label">${t('filter.category')}</legend>${uniq(pool.map((p) => p.category)).map((c) => check('cats', c, esc(loc(CATEGORIES[c])))).join('')}</fieldset>
    ${sizes.length ? `<fieldset><legend class="label">${t('filter.size')}</legend><div class="row">${sizes.map((s) => check('sizes', s, `<span>${s}</span>`, 'pill')).join('')}</div></fieldset>` : ''}
    <fieldset><legend class="label">${t('filter.color')}</legend><div class="row">${uniq(pool.flatMap((p) => p.colors.map((c) => c.id))).map((id) => check('colors', id, `<span style="--sw:${COLORS[id].hex}" title="${esc(loc(COLORS[id].name))}"></span><b class="sr">${esc(loc(COLORS[id].name))}</b>`, 'swatch')).join('')}</div></fieldset>
    <label class="check switch"><input type="checkbox" role="switch" data-f="stock" data-k="f-stock" ${filters.stock ? 'checked' : ''}>${t('filter.inStock')}</label>
    </div><div class="drawer__foot row"><button type="button" class="btn btn--ghost" data-a="clear-filters" data-k="f-clear">${t('filter.clear')}</button><button type="button" class="btn grow" data-a="close" id="filter-show">${tn('filter.show', results().length)}</button></div>`);
  paintRange();
}
function paintRange() {
  const r = $('#range');
  if (!r) return;
  const pct = (v) => `${((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100}%`;
  r.style.setProperty('--a', pct(filters.min));
  r.style.setProperty('--b', pct(filters.max));
  $('#range-values').textContent = `${money(filters.min)} – ${money(filters.max)}`;
}
function onFilterInput(el) {
  const g = el.dataset.f;
  if (g === 'min' || g === 'max') {
    const v = g === 'min' ? Math.min(+el.value, filters.max) : Math.max(+el.value, filters.min);
    filters[g] = v; el.value = v; el.setAttribute('aria-valuetext', money(v)); paintRange();
  } else if (g === 'stock') filters.stock = el.checked;
  else filters[g][el.checked ? 'add' : 'delete'](el.value);
  renderResults();
}
ACTIONS['open-filters'] = () => { renderFilters(); openDialog('filters'); };
ACTIONS['clear-filters'] = () => { filters = noFilters(); if ($('#filters').open) renderFilters(); renderResults(); };
ACTIONS.unfilter = (el) => {
  const { group, value } = el.dataset;
  if (group === 'price') Object.assign(filters, { min: PRICE_MIN, max: PRICE_MAX });
  else if (group === 'stock') filters.stock = false;
  else filters[group].delete(value);
  renderResults();
  if (!document.activeElement || document.activeElement === document.body) $('[data-a="open-filters"]')?.focus();
};
ACTIONS.cat = (el) => {
  filters.cats = new Set(el.dataset.value ? [el.dataset.value] : []);
  $$('[data-a="cat"]').forEach((b) => b.setAttribute('aria-pressed', b === el));
  renderResults();
};

/* ============================================================
   VIEWS — home / shop / objects / about
   ============================================================ */
const categoryStrip = () => {
  const cats = [...new Set(products.filter(scope).map((p) => p.category))];
  const btn = (v, label) => `<button type="button" data-a="cat" data-value="${v}" data-k="cat-${v}" aria-pressed="${v ? filters.cats.size === 1 && filters.cats.has(v) : !filters.cats.size}">${esc(label)}</button>`;
  return `<div class="strip" role="group" aria-label="${t('cat.label')}">${btn('', t('cat.all'))}${cats.map((c) => btn(c, loc(CATEGORIES[c]))).join('')}</div>`;
};
const gridSection = (title, tag = 'h2') => `<section class="wrap section">
  <${tag} class="h2">${title}</${tag}>${categoryStrip()}
  <div class="toolbar"><button type="button" class="btn btn--ghost" data-a="open-filters" data-k="filterbtn">${icon('filter')} ${t('filter.button')} <span class="count count--inline" id="filter-badge" hidden></span></button>
    <p id="count" class="label" aria-live="polite"></p>
    <label class="sort"><span class="label">${t('sort.label')}</span><select data-sort data-k="sort">${['featured', 'priceUp', 'priceDown', 'newest', 'name'].map((s) => `<option value="${s}" ${s === sort ? 'selected' : ''}>${t(`sort.${s}`)}</option>`).join('')}</select></label></div>
  <div class="chips" id="chips"></div><div id="results"></div></section>`;

function homeView() {
  const star = products[0];
  const im = star.colors[0].images;
  const name = loc(star.name);
  return `<section class="hero wrap">
    <div class="hero__text"><p class="label">${t('hero.eyebrow')}</p>
      <h1>${t('hero.title1')} <em>${t('hero.title2')}</em></h1><p class="lead">${t('hero.text')}</p>
      <p class="row"><a class="btn" href="#/product/${star.slug}">${t('hero.cta')} ${icon('arrow')}</a><a class="link" href="#/shop">${t('hero.all')}</a></p></div>
    <a class="hero__main" href="#/product/${star.slug}"><span class="media">${placeholder(star, star.colors[0])}${img(im?.frontImage, t('alt.front', { name }), '', true)}</span></a>
    <figure class="hero__inset"><span class="media">${placeholder(star, star.colors[0])}${img(im?.hoverImage, t('alt.back', { name }))}</span><figcaption class="label">${t('hero.back')}</figcaption></figure>
  </section>
  <section class="wrap section"><h2 class="h2">${t('home.featured')}</h2><ul class="featured">${products.filter((p) => p.featured).map(card).join('')}</ul></section>
  ${gridSection(t('shop.title'))}`;
}
const shopView = () => gridSection(t('shop.title'), 'h1');
const objectsView = () => gridSection(t('objects.title'), 'h1');
const aboutView = () => `<article class="wrap section about"><p class="label">${t('nav.about')}</p><h1>${t('about.title')}</h1><p class="lead">${t('about.p1')}</p><p>${t('about.p2')}</p><p><a class="btn" href="#/shop">${t('cart.browse')}</a></p></article>`;
const notFoundView = () => `<section class="wrap section">${emptyState('search', t('notFound.title'), '', `<a class="btn" href="#/">${t('notFound.cta')}</a>`)}</section>`;

/* ============================================================
   VIEW — product detail
   ============================================================ */
let pdp = null; // { slug, color, size, qty, error, shot }
function productView(p) {
  if (pdp?.slug !== p.slug) pdp = { slug: p.slug, color: p.colors[0].id, size: null, qty: 1, error: false, shot: 0 };
  const c = p.colors.find((x) => x.id === pdp.color);
  const name = loc(p.name);
  const im = c.images;
  // detail_showcase leads; front and back follow
  const gallery = im ? [[im.primaryGalleryImage, 'alt.detail'], [im.frontImage, 'alt.front'], [im.hoverImage, 'alt.back']] : [[null]];
  const left = p.stock - Store.inCart(p.id);
  pdp.qty = Math.max(1, Math.min(pdp.qty, left));
  const related = products.filter((x) => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.featured - a.featured).slice(0, 4);
  const acc = (title, body, open = false) => `<details name="pdp" ${open ? 'open' : ''}><summary data-k="acc-${title}">${title}${icon('plus')}</summary><div>${body}</div></details>`;
  return `<article class="wrap pdp">
    <div class="gallery"><div class="gallery__track" id="track">${gallery.map(([src, alt], i) => `<span class="media"${src ? '' : ` role="img" aria-label="${esc(name)}"`}>${placeholder(p, c)}${img(src, alt ? t(alt, { name }) : '', '', i === 0)}</span>`).join('')}</div>
      ${gallery.length > 1 ? `<div class="gallery__thumbs">${gallery.map(([src], i) => `<button type="button" data-a="shot" data-i="${i}" data-k="shot-${i}" aria-label="${t('a11y.thumb', { n: i + 1 })}" aria-current="${i === pdp.shot}"><span class="media">${placeholder(p, c)}${img(src, '')}</span></button>`).join('')}</div>` : ''}</div>
    <div class="pdp__info">
      <p class="label"><a href="#/shop">${t('nav.shop')}</a> / ${esc(loc(CATEGORIES[p.category]))}</p>
      <h1>${esc(name)}</h1>
      <p class="pdp__meta">${price(p)} ${badge(p)}</p>
      <p class="rating"><span aria-label="${t('a11y.rating', { r: num(p.rating) })}">${icon('star')} ${num(p.rating)}</span> · ${tn('product.reviews', p.reviewCount)}</p>
      <p>${esc(loc(p.description))}</p>
      <fieldset><legend class="label">${t('product.color')}: ${esc(loc(c.name))}</legend><div class="row">${p.colors.map((x) => `<label class="swatch"><input type="radio" name="color" data-pdp="color" data-k="color-${x.id}" value="${x.id}" ${x.id === pdp.color ? 'checked' : ''}><span style="--sw:${x.hex}"></span><b class="sr">${esc(loc(x.name))}</b></label>`).join('')}</div></fieldset>
      <fieldset ${pdp.error ? 'aria-describedby="size-error"' : ''}><legend class="label">${t('product.size')}</legend><div class="row">${p.sizes
        ? p.sizes.map((s) => `<label class="pill"><input type="radio" name="size" data-pdp="size" data-k="size-${s}" value="${s}" ${s === pdp.size ? 'checked' : ''} ${inStockSize(p, s) ? '' : `disabled aria-label="${esc(t('product.soldOutSize', { size: s }))}"`}><span>${s}</span></label>`).join('')
        : `<span class="pill pill--static">${t('product.oneSize')}</span>`}</div>${pdp.error ? `<p class="error" id="size-error" role="alert">${t('product.chooseSize')}</p>` : ''}</fieldset>
      <div class="buy">${stepper(pdp.qty, 'pdp', 'pdp-dec', 'pdp-inc', left)}<button type="button" class="btn grow" data-a="pdp-add" data-k="pdp-add" ${left <= 0 ? 'disabled' : ''}>${p.stock === 0 ? t('product.soldOut') : left <= 0 ? t('toast.max') : t('product.add')}</button></div>
      <button type="button" class="btn btn--ghost wide wishbtn" data-a="wish" data-id="${p.id}" data-k="pdp-wish" aria-pressed="${Store.state.wish.includes(p.id)}">${icon('heart')} ${t(Store.state.wish.includes(p.id) ? 'product.wishRemove' : 'product.wishAdd')}</button>
      <div class="accordion">${acc(t('product.details'), `<ul>${loc(p.details).map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`, true)}
        ${acc(t('product.care'), `<p>${esc(loc(p.material))}</p><p>${esc(loc(p.care))}</p>`)}
        ${acc(t('product.shipping'), `<p>${t('product.shippingText', { amount: money(CONFIG.freeShippingThreshold), flat: money(CONFIG.flatShipping) })}</p>`)}</div>
    </div></article>
    <section class="wrap section"><h2 class="h2">${t('product.related')}</h2><ul class="grid grid--4">${related.map(card).join('')}</ul></section>`;
}
function renderProduct() {
  const p = products.find((x) => x.slug === pdp?.slug);
  if (!p || !location.hash.startsWith('#/product/')) return;
  const open = $$('.accordion details').map((d) => d.open);
  const shot = pdp.shot;
  swap($('#main'), productView(p));
  $$('.accordion details').forEach((d, i) => { d.open = open[i] ?? d.open; });
  const track = $('#track');
  track.scrollTo({ left: track.clientWidth * shot, behavior: 'instant' });
  bindGallery();
}
/** Keeps the thumbnail highlight in step with swiping. */
function bindGallery() {
  const track = $('#track');
  track?.addEventListener('scroll', () => {
    const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    if (i === pdp.shot) return;
    pdp.shot = i;
    $$('.gallery__thumbs button').forEach((b, n) => b.setAttribute('aria-current', n === i));
  }, { passive: true });
}
ACTIONS.shot = (el) => {
  const track = $('#track');
  track.children[+el.dataset.i].scrollIntoView({ block: 'nearest', inline: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
};
ACTIONS['pdp-dec'] = () => { pdp.qty--; renderProduct(); };
ACTIONS['pdp-inc'] = () => { pdp.qty++; renderProduct(); };
ACTIONS['pdp-add'] = () => {
  const p = products.find((x) => x.slug === pdp.slug);
  if (p.sizes && !pdp.size) { pdp.error = true; renderProduct(); $('input[name="size"]:not(:disabled)')?.focus(); return; }
  addToCart(p, pdp.color, pdp.size, pdp.qty);
};
