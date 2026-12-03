'use strict';
/* ============================================================
   CHECKOUT — one page, simulated payment.
   Card details live in memory only; they are never saved.
   ============================================================ */
const CONTACT = ['email', 'name', 'address', 'city', 'zip'];
const CARD = ['card', 'expiry', 'cvc'];
const ATTRS = {
  email: 'type="email" autocomplete="email"', name: 'autocomplete="name"', address: 'autocomplete="street-address"',
  city: 'autocomplete="address-level2"', zip: 'autocomplete="postal-code"',
  card: 'inputmode="numeric" autocomplete="cc-number" maxlength="23" dir="ltr" placeholder="1234 1234 1234 1234"',
  expiry: 'inputmode="numeric" autocomplete="cc-exp" maxlength="5" dir="ltr" placeholder="MM/YY"', cvc: 'inputmode="numeric" autocomplete="cc-csc" maxlength="4" dir="ltr" placeholder="123"',
};
const provider = new FakePaymentProvider();
const co = { data: {}, errors: {}, busy: false, declined: false };
let order = null;

const field = (n) => {
  const err = co.errors[n];
  return `<div class="field field--${n}"><label for="f-${n}">${t(n)}</label><input id="f-${n}" name="${n}" data-co required ${ATTRS[n]} value="${esc(co.data[n])}" ${err ? `aria-invalid="true" aria-describedby="e-${n}"` : ''}><p class="error" id="e-${n}" ${err ? '' : 'hidden'}>${err ? t(err) : ''}</p></div>`;
};
const orderLines = (lines) => `<ul class="lines lines--sm">${lines.map((l) => { const p = byId(l.id) || l; return `<li class="line" data-key="${esc(lineKey(l))}"><span class="line__img">${picture(p.images?.[0] || l.image, '')}<i>${num(l.qty)}</i></span><div class="line__body"><span class="line__name">${esc(byId(l.id) ? pname(p) : l.name)}</span>${l.size ? `<p class="muted">${esc(l.size)}</p>` : ''}</div><b>${money((p.price ?? l.price) * l.qty)}</b></li>`; }).join('')}</ul>`;

function checkoutView() {
  if (!Store.state.cart.length) return `<section class="wrap narrow">${emptyState('bag', t('emptyCart'), keepShopping())}</section>`;
  const u = Store.state.user;
  if (u) { co.data.email ??= u.email; co.data.name ??= u.name; }
  const x = Store.totals();
  return `<section class="wrap checkout"><h1>${t('checkout')}</h1>
    <div class="checkout__cols"><form class="checkout__form" data-form="checkout" novalidate>
      ${co.declined ? `<p class="alert" role="alert">${t('declined')}</p>` : ''}
      <fieldset class="panel"><legend>${t('yourInfo')}</legend><div class="fields">${CONTACT.map(field).join('')}</div></fieldset>
      <fieldset class="panel"><legend>${t('delivery')}</legend><div class="options">${Object.keys(CONFIG.shipping).map((k) => {
        const cost = Store.totals(Store.state.cart, k).shipping;
        return `<label class="option"><input type="radio" name="ship" value="${k}" data-ship ${Store.state.ship === k ? 'checked' : ''}><span>${t(k)}</span><b>${cost ? money(cost) : t('free')}</b></label>`;
      }).join('')}</div></fieldset>
      <fieldset class="panel"><legend>${t('payment')}</legend><div class="fields">${CARD.map(field).join('')}</div>
        <p class="hint">${t('declineHint')} <button type="button" class="linkbtn" data-a="co-demo">${t('demoCard')}</button></p></fieldset>
      <button class="btn btn--wide btn--lg" ${co.busy ? 'disabled aria-busy="true"' : ''}>${co.busy ? `<span class="spinner"></span>${t('processing')}` : `${icon('lock')}${t('pay', { a: money(x.total) })}`}</button>
      <p class="muted center">${t('footer')}</p></form>
    <aside class="panel summary"><h2>${t('summary')}</h2>${orderLines(Store.state.cart)}${totalsList(x)}</aside></div></section>`;
}
function renderCheckout() { if (location.hash === '#/checkout') morph($('#main'), checkoutView()); }

function showError(n, key) {
  co.errors[n] = key;
  const input = $(`#f-${n}`), msg = $(`#e-${n}`);
  if (!input) return;
  if (key) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', `e-${n}`); } else input.removeAttribute('aria-invalid');
  msg.hidden = !key;
  msg.textContent = key ? t(key) : '';
}
function onCheckoutInput(el) {
  const n = el.name;
  if (n === 'card') el.value = formatCard(el.value);
  if (n === 'expiry') el.value = formatExpiry(el.value);
  if (n === 'cvc') el.value = digits(el.value).slice(0, 4);
  co.data[n] = el.value;
  if (co.errors[n]) showError(n, validateField(n, el.value));
}
async function submitCheckout() {
  if (co.busy) return;
  const bad = [...CONTACT, ...CARD].filter((n) => { showError(n, validateField(n, co.data[n])); return co.errors[n]; });
  if (bad.length) { replay($(`#f-${bad[0]}`), 'shake'); $(`#f-${bad[0]}`).focus(); return; }
  const lines = Store.state.cart.map((l) => { const p = byId(l.id); return { ...l, name: pname(p), price: p.price, image: p.images[0] }; });
  const snapshot = { lines, totals: Store.totals() };
  co.busy = true; co.declined = false;
  renderCheckout();
  const result = await provider.confirmPayment(await provider.createPaymentIntent(snapshot.totals), co.data);
  co.busy = false;
  if (location.hash !== '#/checkout') return; // left mid-payment: nothing charged or cleared
  if (result.status !== 'succeeded') { co.declined = true; renderCheckout(); $('.alert')?.scrollIntoView({ block: 'center' }); return; }
  order = { ...snapshot, number: `${CONFIG.orderPrefix}-${Date.now().toString(36).toUpperCase()}`, at: Date.now() };
  // stock goes down for real in the shared catalog
  for (const l of lines) { const p = byId(l.id); if (p) Catalog.put({ ...p, stock: Math.max(0, p.stock - l.qty) }); }
  co.data = {}; co.errors = {};
  Object.assign(Store.state, { cart: [], promo: null, orders: [order, ...Store.state.orders].slice(0, 20) });
  location.hash = '#/done';
  Store.commit();
}
ACTIONS['co-demo'] = () => { Object.assign(co.data, DEMO_CARD); CARD.forEach((n) => delete co.errors[n]); renderCheckout(); };

const doneView = () => (order ? `<section class="wrap narrow done">
  <svg class="done__check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15 27 7 7 15-16"/></svg>
  <h1>${t('thanks')}</h1><p>${t('order', { n: order.number })}</p><p class="muted">${t('footer')}</p>
  <div class="panel">${orderLines(order.lines)}${totalsList(order.totals)}</div>${keepShopping()}</section>` : null);
