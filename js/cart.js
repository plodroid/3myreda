'use strict';
/* ============================================================
   CART & WISHLIST drawers
   ============================================================ */
function addToCart(p, size, qty, source) {
  if (!Store.add(p.id, size, qty)) { toast(t('maxStock')); return false; }
  flyToCart(source);
  toast(t('added'), { a: 'open-cart', label: t('cart') });
  return true;
}
ACTIONS.quick = (el) => {
  const p = byId(el.dataset.id);
  if (p.sizes?.length || p.stock <= 0) { location.hash = `#/p/${encodeURIComponent(p.id)}`; if (p.sizes?.length) toast(t('chooseSize')); return; }
  addToCart(p, null, 1, $('img', el.closest('li')));
};
ACTIONS.wish = (el) => {
  const on = Store.toggleWish(el.dataset.id);
  $$(`.heart[data-id="${CSS.escape(el.dataset.id)}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); if (on) replay(b, 'beat'); });
  toast(t(on ? 'saved' : 'unsaved'));
};
ACTIONS['open-cart'] = () => { renderCart(); openDialog('cart'); };
ACTIONS['open-wish'] = () => { renderWish(); openDialog('wish'); };
const lineBy = (key) => Store.state.cart.find((l) => lineKey(l) === key);
ACTIONS['cart-dec'] = (el) => Store.setQty(el.dataset.keyRef, lineBy(el.dataset.keyRef).qty - 1);
ACTIONS['cart-inc'] = (el) => Store.setQty(el.dataset.keyRef, lineBy(el.dataset.keyRef).qty + 1);
ACTIONS['cart-remove'] = (el) => {
  const li = el.closest('li');
  const done = () => { Store.remove(el.dataset.keyRef); $('#cart [data-a="close"]')?.focus(); };
  if (calm()) { done(); return; }
  li.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(16px)' }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished.then(done);
};
ACTIONS['wish-add'] = (el) => {
  const p = byId(el.dataset.id);
  if (p.sizes?.length) { $('#wish').close(); location.hash = `#/p/${encodeURIComponent(p.id)}`; return; }
  if (addToCart(p, null, 1)) Store.toggleWish(p.id);
};

const lineHtml = (p, key, body, end) => `<li class="line" data-key="${esc(key)}"><a href="#/p/${encodeURIComponent(p.id)}" data-a="close" tabindex="-1" aria-hidden="true" class="line__img">${picture(p.images[0], '')}</a>
  <div class="line__body"><a class="line__name" href="#/p/${encodeURIComponent(p.id)}" data-a="close">${esc(pname(p))}</a>${body}</div>${end}</li>`;
const totalsList = (x) => `<dl class="totals"><div><dt>${t('subtotal')}</dt><dd>${money(x.subtotal)}</dd></div>
  ${x.discount ? `<div class="totals__save"><dt>${t('discount')}</dt><dd>−${money(x.discount)}</dd></div>` : ''}
  <div><dt>${t('shipping')}</dt><dd>${x.shipping ? money(x.shipping) : t('free')}</dd></div>
  <div class="totals__grand"><dt>${t('total')}</dt><dd>${money(x.total)}</dd></div></dl>`;

let promoError = false;
function renderCart() {
  const { cart, promo } = Store.state;
  const x = Store.totals();
  const items = cart.map((l) => {
    const p = byId(l.id), key = lineKey(l);
    return lineHtml(p, key, `${l.size ? `<p class="muted">${t('size')}: ${esc(l.size)}</p>` : ''}${price(p)}${stepper(l.qty, key, 'cart-dec', 'cart-inc', p.stock - Store.inCart(p.id) + l.qty)}`,
      `<button type="button" class="iconbtn iconbtn--sm" data-a="cart-remove" data-key-ref="${esc(key)}" aria-label="${esc(`${t('remove')}: ${pname(p)}`)}">${icon('trash')}</button>`);
  }).join('');
  const progress = Math.min(100, (x.subtotal / CONFIG.freeShippingThreshold) * 100);
  morph($('#cart'), `${dialogHead('cart-title', `${t('cart')} <span class="muted">(${num(Store.count())})</span>`)}
  ${!cart.length ? `<div class="sheet__body">${emptyState('bag', t('emptyCart'), keepShopping('data-a="close"'))}</div>` : `
    <div class="sheet__body"><div class="shipbar"><p>${icon('truck')}${x.toFree ? t('toFree', { a: money(x.toFree) }) : t('gotFree')}</p><span class="meter"><i style="width:${x.toFree ? progress : 100}%"></i></span></div><ul class="lines">${items}</ul></div>
    <footer class="sheet__foot"><form class="promo" data-form="promo" novalidate><input name="code" placeholder="${t('promo')}" aria-label="${t('promo')}" autocomplete="off" ${promoError ? 'aria-invalid="true"' : ''}><button class="btn btn--ghost btn--sm">${t('apply')}</button></form>
    <p class="promo__msg ${promoError ? 'error' : 'ok'}" role="status">${promoError ? t('badPromo') : promo ? `${icon('check')}${t('okPromo', { c: promo })}` : ''}</p>
    ${totalsList(x)}<a class="btn btn--wide" href="#/checkout" data-a="close">${icon('lock')}${t('checkout')}</a></footer>`}`);
}
function renderWish() {
  const items = Store.state.wish.map(byId).filter(Boolean).map((p) => lineHtml(p, p.id, `${price(p)}<button type="button" class="btn btn--sm btn--ghost" data-a="wish-add" data-id="${esc(p.id)}">${p.sizes?.length ? t('size') : t('add')}</button>`,
    `<button type="button" class="iconbtn iconbtn--sm" data-a="wish" data-id="${esc(p.id)}" aria-label="${esc(`${t('remove')}: ${pname(p)}`)}">${icon('close')}</button>`)).join('');
  morph($('#wish'), `${dialogHead('wish-title', t('wish'))}<div class="sheet__body">${items ? `<ul class="lines">${items}</ul>` : emptyState('heart', t('emptyWish'), keepShopping('data-a="close"'))}</div>`);
}
