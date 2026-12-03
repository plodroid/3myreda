'use strict';
/* ============================================================
   CART & WISHLIST
   ============================================================ */
function addToCart(p, size, qty, source) {
  if (!Store.add(p.id, size, qty)) { toast(t('maxStock')); return false; }
  flyToCart(source);
  toast(t('added'), true);
  return true;
}
ACTIONS.quick = (el) => {
  const p = byId(el.dataset.id);
  if (p.sizes) { location.hash = `#/p/${p.id}`; toast(t('chooseSize')); return; }
  const r = el.getBoundingClientRect();
  if (addToCart(p, null, 1, $('img', el.closest('li')))) burst(r.left + r.width / 2, r.top, 'coin', 7);
};
ACTIONS.wish = (el) => {
  const r = el.getBoundingClientRect(), id = el.dataset.id;
  const on = Store.toggleWish(id);
  if (on) { burst(r.left + r.width / 2, r.top + r.height / 2, 'sparkles', 8); $$(`.heart[data-id="${id}"]`).forEach((b) => replay(b, 'beat')); }
  toast(t(on ? 'saved' : 'unsaved'));
};
ACTIONS['open-cart'] = () => { renderCart(); openDialog('cart'); };
ACTIONS['open-wish'] = () => { renderWish(); openDialog('wish'); };
const lineBy = (key) => Store.state.cart.find((l) => lineKey(l) === key);
ACTIONS['cart-dec'] = (el) => Store.setQty(el.dataset.key, lineBy(el.dataset.key).qty - 1);
ACTIONS['cart-inc'] = (el) => Store.setQty(el.dataset.key, lineBy(el.dataset.key).qty + 1);
ACTIONS['cart-remove'] = (el) => {
  const key = el.dataset.key;
  el.closest('li').animate([{ opacity: 1 }, { opacity: 0, translate: '40px 0' }], { duration: calm() ? 1 : 220, easing: 'ease-out', fill: 'forwards' }).finished.then(() => {
    Store.remove(key);
    if (!$('#cart').contains(document.activeElement)) $('#cart button')?.focus();
  });
};
ACTIONS['wish-add'] = (el) => {
  const p = byId(el.dataset.id);
  if (p.sizes) { $('#wish').close(); location.hash = `#/p/${p.id}`; return; }
  if (addToCart(p, null, 1)) Store.toggleWish(p.id);
};

const lineHtml = (p, body, end) => `<li class="line"><a href="#/p/${p.id}" data-a="close" tabindex="-1" aria-hidden="true">${media(p)}</a><div><a class="line__name" href="#/p/${p.id}" data-a="close" data-k="ln-${p.id}">${esc(pname(p))}</a>${body}</div>${end}</li>`;
const totalsList = (x) => `<dl class="totals"><div><dt>${t('subtotal')}</dt><dd>${money(x.subtotal)}</dd></div>
  ${x.discount ? `<div class="save"><dt>${t('discount')}</dt><dd>−${money(x.discount)}</dd></div>` : ''}
  <div><dt>${t('shipping')}</dt><dd>${x.shipping ? money(x.shipping) : t('free')}</dd></div>
  <div class="totals__grand"><dt>${t('total')}</dt><dd data-total="${x.total}">${money(x.total)}</dd></div></dl>`;

let promoError = false;
let lastTotal = 0;
/** Counts the grand total up or down to its new value. */
function countTo(el, from) {
  const to = +el.dataset.total, start = performance.now();
  if (calm() || from === to) return;
  const step = (now) => {
    const k = Math.min(1, (now - start) / 450);
    el.textContent = money(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function renderCart() {
  const { cart, promo } = Store.state;
  const x = Store.totals();
  const items = cart.map((l) => {
    const p = byId(l.id), key = lineKey(l);
    return lineHtml(p, `${l.size ? `<p class="muted">${t('size')}: ${l.size}</p>` : ''}${price(p)}<div class="row">${stepper(l.qty, key, 'cart-dec', 'cart-inc', p.stock - Store.inCart(p.id) + l.qty)}</div>`,
      `<button type="button" class="iconbtn" data-a="cart-remove" data-key="${esc(key)}" data-k="rm-${esc(key)}" aria-label="${esc(`${t('remove')}: ${pname(p)}`)}">${icon('close')}</button>`);
  }).join('');
  swap($('#cart'), `${dialogHead('cart-title', `${t('cart')} (${num(Store.count())})`)}
  ${!cart.length ? `<div class="drawer__body">${emptyState('shopping_bags', t('emptyCart'), keepShopping('data-a="close"'))}</div>` : `
    <div class="drawer__body"><div class="shipbar"><span>🚚 ${x.toFree ? t('toFree', { a: money(x.toFree) }) : t('gotFree')}</span><span class="claim" style="--p:${x.toFree ? (x.subtotal / CONFIG.freeShippingThreshold) * 100 : 100}%"><i></i></span></div><ul>${items}</ul></div>
    <div class="drawer__foot"><form class="promo" data-form="promo" novalidate><input name="code" data-k="promo" placeholder="${t('promo')}" aria-label="${t('promo')}" autocomplete="off" ${promoError ? 'aria-invalid="true"' : ''}><button class="btn btn--ghost" data-k="apply">${t('apply')}</button></form>
    <p class="${promoError ? 'error' : 'ok'}" role="status">${promoError ? t('badPromo') : promo ? t('okPromo', { c: promo }) : ''}</p>
    ${totalsList(x)}<a class="btn btn--big wide pulse" href="#/checkout" data-a="close" data-k="checkout">${t('checkout')}</a></div>`}`);
  const total = $('#cart [data-total]');
  if (total) countTo(total, lastTotal);
  lastTotal = x.total;
}
function renderWish() {
  const items = Store.state.wish.map(byId).map((p) => lineHtml(p, `${price(p)}<button type="button" class="btn btn--small" data-a="wish-add" data-id="${p.id}" data-k="wa-${p.id}">${t(p.sizes ? 'size' : 'add')}</button>`,
    `<button type="button" class="iconbtn" data-a="wish" data-id="${p.id}" data-k="wr-${p.id}" aria-label="${esc(`${t('remove')}: ${pname(p)}`)}">${icon('close')}</button>`)).join('');
  swap($('#wish'), `${dialogHead('wish-title', t('wish'))}<div class="drawer__body">${items ? `<ul>${items}</ul>` : emptyState('sparkles', t('emptyWish'), keepShopping('data-a="close"'))}</div>`);
}
