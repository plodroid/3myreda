'use strict';
/* ============================================================
   CHECKOUT — one page, simulated payment.
   Card details live in memory only; they are never persisted.
   ============================================================ */
const FIELDS = ['email', 'name', 'address', 'city', 'zip', 'card', 'expiry', 'cvc'];
const ATTRS = {
  email: 'type="email" autocomplete="email"', name: 'autocomplete="name"', address: 'autocomplete="street-address"',
  city: 'autocomplete="address-level2"', zip: 'autocomplete="postal-code"',
  card: 'inputmode="numeric" autocomplete="cc-number" maxlength="23" dir="ltr"', expiry: 'inputmode="numeric" autocomplete="cc-exp" maxlength="5" dir="ltr"',
  cvc: 'inputmode="numeric" autocomplete="cc-csc" maxlength="4" dir="ltr"',
};
const provider = new FakePaymentProvider();
const co = { data: {}, errors: {}, busy: false, declined: false };
let order = null;

const field = (n) => {
  const err = co.errors[n];
  return `<div class="field field--${n}"><label for="f-${n}">${t(n)}</label><input id="f-${n}" name="${n}" data-co data-k="co-${n}" required ${ATTRS[n]} value="${esc(co.data[n])}" ${err ? `aria-invalid="true" aria-describedby="e-${n}"` : ''}><p class="error" id="e-${n}" ${err ? '' : 'hidden'}>${err ? t(err) : ''}</p></div>`;
};
const orderLines = (lines) => `<ul>${lines.map((l) => { const p = byId(l.id); return `<li class="line">${media(p)}<div><span class="line__name">${esc(pname(p))}</span><p class="muted">${l.size ? `${l.size} · ` : ''}× ${num(l.qty)}</p></div><b>${money(p.price * l.qty)}</b></li>`; }).join('')}</ul>`;

function checkoutView() {
  if (!Store.state.cart.length) return `<section class="wrap">${emptyState('shopping_bags', t('emptyCart'), keepShopping())}</section>`;
  const x = Store.totals();
  return `<section class="wrap checkout"><h1>${t('checkout')}</h1><p class="demo">${t('demo')}</p>
    <div class="checkout__cols"><form class="panel" data-form="checkout" novalidate>
      ${co.declined ? `<p class="alert" role="alert">${t('declined')}</p>` : ''}
      <div class="fields">${FIELDS.map(field).join('')}</div>
      <p class="muted">${t('declineHint')}</p>
      <button type="button" class="btn btn--ghost" data-a="co-demo" data-k="demo">${t('demoCard')}</button>
      <button class="btn btn--big wide" data-k="pay" ${co.busy ? 'disabled aria-busy="true"' : ''}>${co.busy ? `<span class="spinner"></span> ${t('processing')}` : t('pay', { a: money(x.total) })}</button></form>
    <aside class="panel">${orderLines(Store.state.cart)}${totalsList(x)}</aside></div></section>`;
}
function renderCheckout() { if (location.hash === '#/checkout') swap($('#main'), checkoutView()); }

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
  const bad = FIELDS.filter((n) => { showError(n, validateField(n, co.data[n])); return co.errors[n]; });
  if (bad.length) { replay($(`#f-${bad[0]}`), 'shake'); $(`#f-${bad[0]}`).focus(); return; }
  const snapshot = { lines: structuredClone(Store.state.cart), totals: Store.totals() };
  co.busy = true; co.declined = false;
  renderCheckout();
  const result = await provider.confirmPayment(await provider.createPaymentIntent(snapshot.totals), co.data);
  co.busy = false;
  if (location.hash !== '#/checkout') return; // user left mid-payment: nothing is charged or cleared
  if (result.status !== 'succeeded') { co.declined = true; renderCheckout(); return; }
  order = { ...snapshot, number: `${CONFIG.orderPrefix}-${Date.now().toString(36).toUpperCase()}` };
  co.data = {}; co.errors = {};
  // a used coupon is spent, and the wheel can be spun again
  Object.assign(Store.state, { cart: [], promo: null, prize: null });
  location.hash = '#/done';
  Store.commit();
}
ACTIONS['co-demo'] = () => { Object.assign(co.data, DEMO_CARD); ['card', 'expiry', 'cvc'].forEach((n) => delete co.errors[n]); renderCheckout(); };

const doneView = () => (order ? `<section class="wrap done">${deco('wrapped_gift', 'float')}<h1>${t('thanks')}</h1><p>${t('order', { n: order.number })}</p><p class="demo">${t('demo')}</p>
  <div class="panel">${orderLines(order.lines)}${totalsList(order.totals)}</div>${keepShopping()}</section>` : shopView());
