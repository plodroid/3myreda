'use strict';
/* ============================================================
   CART & WISHLIST ACTIONS
   ============================================================ */
function addToCart(p, colorId, size, qty = 1) {
  const n = Store.add(p.id, colorId, size, qty);
  if (n) toast(t('toast.added', { name: loc(p.name) }), { cartLink: true });
  else toast(t('toast.max'));
  return n;
}
ACTIONS['open-cart'] = () => { renderCart(); openDialog('cart'); };
ACTIONS['open-wish'] = () => { renderWish(); openDialog('wish'); };
ACTIONS.wish = (el) => {
  const p = byId(el.dataset.id);
  const on = Store.toggleWish(p.id);
  if (on) $$(`[data-a="wish"][data-id="${p.id}"]`).forEach((b) => b.classList.add('beat'));
  toast(t(on ? 'toast.wished' : 'toast.unwished', { name: loc(p.name) }));
};
const lineBy = (key) => Store.state.cart.find((l) => lineKey(l) === key);
ACTIONS['cart-dec'] = (el) => Store.setQty(el.dataset.key, lineBy(el.dataset.key).qty - 1);
ACTIONS['cart-inc'] = (el) => Store.setQty(el.dataset.key, lineBy(el.dataset.key).qty + 1);
ACTIONS['cart-remove'] = (el) => {
  const name = loc(byId(lineBy(el.dataset.key).id).name);
  Store.remove(el.dataset.key);
  toast(t('toast.removed', { name }));
  if (!$('#cart').contains(document.activeElement)) $('#cart button')?.focus();
};
ACTIONS['wish-move'] = (el) => {
  const p = byId(el.dataset.id);
  const row = el.closest('li');
  const size = $('select', row)?.value || null;
  if (p.sizes && !size) { $('.error', row).hidden = false; $('select', row).focus(); return; }
  if (addToCart(p, p.colors[0].id, size)) Store.toggleWish(p.id);
};

/* ============================================================
   DRAWERS
   ============================================================ */
const variantText = (l) => `${loc(byId(l.id).colors.find((c) => c.id === l.color).name)} · ${l.size || t('product.oneSize')}`;
const totalsList = (x) => `<dl class="totals"><div><dt>${t('cart.subtotal')}</dt><dd>${money(x.subtotal)}</dd></div>
  ${x.discount ? `<div><dt>${t('cart.discount')}</dt><dd>−${money(x.discount)}</dd></div>` : ''}
  <div><dt>${t('cart.shipping')}</dt><dd>${x.shipping ? money(x.shipping) : t('cart.free')}</dd></div>
  <div class="totals__grand"><dt>${t('cart.total')}</dt><dd>${money(x.total)}</dd></div></dl>`;

let promoError = false;
function renderCart() {
  const { cart, promo } = Store.state;
  const x = Store.totals();
  const items = cart.map((l) => {
    const p = byId(l.id);
    const key = lineKey(l);
    const max = p.stock - Store.inCart(p.id) + l.qty;
    return `<li class="line"><a href="#/product/${p.slug}" tabindex="-1" aria-hidden="true">${media(p, p.colors.find((c) => c.id === l.color))}</a>
      <div><a class="line__name" href="#/product/${p.slug}" data-k="ln-${esc(key)}">${esc(loc(p.name))}</a><p class="muted">${esc(variantText(l))}</p>
      <div class="row">${stepper(l.qty, key, 'cart-dec', 'cart-inc', max)}<button type="button" class="link" data-a="cart-remove" data-key="${esc(key)}" data-k="rm-${esc(key)}">${t('cart.remove')}</button></div></div>
      <p class="price">${money(p.price * l.qty)}</p></li>`;
  }).join('');
  swap($('#cart'), `${dialogHead('cart-title', t('cart.title'), cart.length ? ` <small class="label">${tn('cart.items', Store.count())}</small>` : '')}
  ${!cart.length ? `<div class="drawer__body">${emptyState('bag', t('cart.empty'), t('cart.emptyHint'), `<a class="btn" href="#/shop" data-a="close">${t('cart.browse')}</a>`)}</div>` : `
    <div class="drawer__body"><p class="shipbar"><span>${x.toFree ? t('cart.toFree', { amount: money(x.toFree) }) : t('cart.freeUnlocked')}</span><progress max="${CONFIG.freeShippingThreshold}" value="${x.toFree ? x.subtotal : CONFIG.freeShippingThreshold}" aria-hidden="true"></progress></p>
    <ul class="lines">${items}</ul></div>
    <div class="drawer__foot"><form class="promo" data-form="promo" novalidate><input name="code" data-k="promo" placeholder="${t('cart.promo')}" aria-label="${t('cart.promo')}" autocomplete="off" ${promoError ? 'aria-invalid="true" aria-describedby="promo-msg"' : ''}><button class="btn btn--ghost" data-k="apply">${t('cart.apply')}</button></form>
    <p id="promo-msg" class="${promoError ? 'error' : 'muted'}" role="status">${promoError ? t('cart.promoBad') : promo ? t('cart.promoOk', { code: promo }) : ''}</p>
    ${totalsList(x)}<a class="btn wide" href="#/checkout" data-a="close" data-k="checkout">${icon('lock')} ${t('cart.checkout')}</a></div>`}`);
}

function renderWish() {
  const items = Store.state.wish.map(byId).map((p) => `<li class="line"><a href="#/product/${p.slug}" tabindex="-1" aria-hidden="true">${media(p)}</a>
    <div><a class="line__name" href="#/product/${p.slug}" data-k="wl-${p.id}">${esc(loc(p.name))}</a>${price(p)}
    <div class="row">${p.sizes && p.stock ? `<select data-k="ws-${p.id}" aria-label="${t('product.size')}"><option value="">${t('product.size')}</option>${p.sizes.map((s) => `<option value="${s}" ${inStockSize(p, s) ? '' : 'disabled'}>${s}</option>`).join('')}</select>` : ''}
    <button type="button" class="btn btn--small" data-a="wish-move" data-id="${p.id}" data-k="wm-${p.id}" ${p.stock ? '' : 'disabled'}>${t(p.stock ? 'wish.move' : 'product.soldOut')}</button></div>
    <p class="error" role="alert" hidden>${t('product.chooseSize')}</p></div>
    <button type="button" class="iconbtn" data-a="wish" data-id="${p.id}" data-k="wr-${p.id}" aria-label="${esc(`${t('product.wishRemove')}: ${loc(p.name)}`)}">${icon('close')}</button></li>`).join('');
  swap($('#wish'), `${dialogHead('wish-title', t('wish.title'))}<div class="drawer__body">${items ? `<ul class="lines">${items}</ul>`
    : emptyState('heart', t('wish.empty'), t('wish.emptyHint'), `<a class="btn" href="#/shop" data-a="close">${t('cart.browse')}</a>`)}</div>`);
}

/* ============================================================
   SEARCH OVERLAY
   ============================================================ */
function renderSearch() {
  swap($('#search'), `${dialogHead('search-title', t('search.title'))}<input type="search" id="q" data-k="q" placeholder="${t('search.placeholder')}" aria-label="${t('a11y.search')}" autocomplete="off" autofocus><ul class="search__list" id="hits" aria-live="polite"></ul>`);
  renderHits();
}
function renderHits() {
  const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(lang);
  const q = fold($('#q').value.trim());
  const hits = products.filter((p) => fold(loc(p.name)).includes(q));
  $('#hits').innerHTML = hits.map((p) => `<li><a href="#/product/${p.slug}" data-a="close">${media(p)}<span>${esc(loc(p.name))}</span>${price(p)}</a></li>`).join('') || `<li class="muted">${t('search.none')}</li>`;
}
ACTIONS['open-search'] = () => { renderSearch(); openDialog('search'); $('#q').focus(); };
