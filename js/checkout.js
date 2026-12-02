'use strict';
/* ============================================================
   CHECKOUT — Contact → Shipping → Payment → Review → Confirmation
   Card details live in memory only; they are never persisted.
   ============================================================ */
const STEPS = ['contact', 'shipping', 'payment', 'review'];
const FIELDS = { contact: ['email', 'phone'], shipping: ['name', 'address', 'city', 'zip', 'country'], payment: ['card', 'expiry', 'cvc', 'cardName'] };
const ATTRS = {
  email: 'type="email" autocomplete="email"', phone: 'type="tel" autocomplete="tel"', name: 'autocomplete="name"',
  address: 'autocomplete="street-address"', city: 'autocomplete="address-level2"', zip: 'autocomplete="postal-code"',
  card: 'inputmode="numeric" autocomplete="cc-number" maxlength="23" dir="ltr"', expiry: 'inputmode="numeric" autocomplete="cc-exp" maxlength="5" dir="ltr"',
  cvc: 'inputmode="numeric" autocomplete="cc-csc" maxlength="4" dir="ltr"', cardName: 'autocomplete="cc-name"',
};
const provider = new FakePaymentProvider();
const freshCheckout = () => ({ step: 0, data: { country: 'DZ' }, errors: {}, busy: false, declined: false });
let co = freshCheckout();
let order = null;

function field(n) {
  const v = co.data[n] || '';
  const err = co.errors[n];
  const common = `id="f-${n}" name="${n}" data-co data-k="co-${n}" ${n === 'phone' ? '' : 'required'} ${err ? `aria-invalid="true" aria-describedby="e-${n}"` : ''}`;
  const control = n === 'country'
    ? `<select ${common} autocomplete="country">${['DZ', 'GB', 'US', 'FR', 'ES', 'DE'].map((c) => `<option value="${c}" ${v === c ? 'selected' : ''}>${t(`country.${c}`)}</option>`).join('')}</select>`
    : `<input ${common} ${ATTRS[n]} value="${esc(v)}">`;
  return `<div class="field field--${n}"><label for="f-${n}">${t(`field.${n}`)}</label>${control}<p class="error" id="e-${n}" ${err ? '' : 'hidden'}>${err ? t(err) : ''}</p></div>`;
}
const cardPreview = () => `<div class="ccard" aria-hidden="true"><span class="ccard__chip"></span>
  <p class="ccard__num" dir="ltr" id="pv-card">${esc(co.data.card || '•••• •••• •••• ••••')}</p>
  <p><small>${t('card.holder')}</small><span id="pv-cardName">${esc(co.data.cardName || '—')}</span></p>
  <p><small>${t('card.expires')}</small><span id="pv-expiry">${esc(co.data.expiry || 'MM/YY')}</span></p></div>`;

const orderLines = (lines) => `<ul class="lines lines--compact">${lines.map((l) => { const p = byId(l.id); return `<li class="line">${media(p, p.colors.find((c) => c.id === l.color))}<div><p class="line__name">${esc(loc(p.name))}</p><p class="muted">${esc(variantText(l))} · × ${num(l.qty)}</p></div><p class="price">${money(p.price * l.qty)}</p></li>`; }).join('')}</ul>`;

function reviewBlock() {
  const d = co.data;
  const row = (i, body) => `<div class="review"><div><p class="label">${t(`step.${STEPS[i]}`)}</p><p>${body}</p></div><button type="button" class="link" data-a="co-goto" data-i="${i}" data-k="edit-${i}" ${co.busy ? 'disabled' : ''}>${t('checkout.edit')}</button></div>`;
  return row(0, [d.email, d.phone].filter(Boolean).map(esc).join('<br>'))
    + row(1, `${esc(d.name)}<br>${esc(d.address)}<br>${esc(d.zip)} ${esc(d.city)}, ${t(`country.${d.country}`)}`)
    + row(2, t('checkout.cardEnding', { last: digits(d.card).slice(-4) }));
}

function checkoutView() {
  if (!Store.state.cart.length && !co.busy) return `<section class="wrap section">${emptyState('bag', t('cart.empty'), t('cart.emptyHint'), `<a class="btn" href="#/shop">${t('cart.browse')}</a>`)}</section>`;
  const key = STEPS[co.step];
  const totals = Store.totals();
  const body = key === 'review' ? reviewBlock()
    : `${key === 'payment' ? `${cardPreview()}<button type="button" class="btn btn--ghost btn--small" data-a="co-demo" data-k="demo">${t('checkout.demoCard')}</button>` : ''}<div class="fields">${FIELDS[key].map(field).join('')}</div>${key === 'payment' ? `<p class="muted">${t('checkout.declineHint')}</p>` : ''}`;
  return `<section class="wrap section checkout"><p class="demo-badge">${icon('lock')} ${t('checkout.demo')}</p><h1 class="h2">${t('checkout.title')}</h1>
    <ol class="progress" aria-label="${t('checkout.steps')}">${STEPS.map((s, i) => `<li ${i === co.step ? 'aria-current="step"' : ''} class="${i < co.step ? 'done' : ''}">${t(`step.${s}`)}</li>`).join('')}</ol>
    <div class="checkout__cols"><form data-form="checkout" novalidate><h2 id="step-title" tabindex="-1">${t(`step.${key}`)}</h2>
      ${co.declined ? `<p class="alert" role="alert">${t('error.declined')}</p>` : ''}${body}
      <div class="row checkout__nav">${co.step ? `<button type="button" class="btn btn--ghost" data-a="co-goto" data-i="${co.step - 1}" data-k="back" ${co.busy ? 'disabled' : ''}>${t('checkout.back')}</button>` : ''}
      <button class="btn grow" data-k="next" ${co.busy ? 'disabled aria-busy="true"' : ''}>${co.busy ? `<span class="spinner"></span> ${t('checkout.processing')}` : key === 'review' ? t('checkout.place', { amount: money(totals.total) }) : t('checkout.next')}</button></div></form>
    <aside class="summary"><h2 class="label">${t('checkout.summary')}</h2>${orderLines(Store.state.cart)}${totalsList(totals)}</aside></div></section>`;
}
const onCheckout = () => location.hash === '#/checkout';
function renderCheckout(focusTitle = false) {
  if (!onCheckout()) return;
  swap($('#main'), checkoutView());
  if (focusTitle) $('#step-title')?.focus();
}

function onCheckoutInput(el) {
  const n = el.name;
  if (n === 'card') el.value = formatCard(el.value);
  if (n === 'expiry') el.value = formatExpiry(el.value);
  if (n === 'cvc') el.value = digits(el.value).slice(0, 4);
  co.data[n] = el.value;
  const pv = $(`#pv-${n}`);
  if (pv) pv.textContent = el.value || { card: '•••• •••• •••• ••••', expiry: 'MM/YY', cardName: '—' }[n];
  if (co.errors[n]) showError(n, validateField(n, el.value));
}
function showError(n, key) {
  co.errors[n] = key;
  const input = $(`#f-${n}`);
  const msg = $(`#e-${n}`);
  if (!input || !msg) return;
  input.toggleAttribute('aria-invalid', !!key);
  if (key) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', `e-${n}`); }
  msg.hidden = !key;
  msg.textContent = key ? t(key) : '';
}

async function submitCheckout() {
  if (co.busy) return;
  const key = STEPS[co.step];
  if (key !== 'review') {
    const bad = FIELDS[key].filter((n) => { showError(n, validateField(n, co.data[n])); return co.errors[n]; });
    if (bad.length) { $(`#f-${bad[0]}`).focus(); return; }
    co.step++;
    renderCheckout(true);
    return;
  }
  const session = co;
  const snapshot = { lines: structuredClone(Store.state.cart), totals: Store.totals(), name: co.data.name.trim().split(/\s+/)[0] };
  co.busy = true; co.declined = false;
  renderCheckout();
  const intent = await provider.createPaymentIntent(snapshot.totals);
  const res = await provider.confirmPayment(intent, co.data);
  if (co !== session) return; // user left checkout mid-payment
  co.busy = false;
  if (res.status !== 'succeeded') { co.declined = true; renderCheckout(); return; }
  const rand = [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  order = { ...snapshot, number: `${CONFIG.orderPrefix}-${rand}`, date: new Date() };
  co = freshCheckout();
  Object.assign(Store.state, { cart: [], promo: null });
  location.hash = '#/confirmation';
  Store.commit();
}
ACTIONS['co-goto'] = (el) => { co.step = +el.dataset.i; co.declined = false; renderCheckout(true); };
ACTIONS['co-demo'] = () => { Object.assign(co.data, DEMO_CARD); FIELDS.payment.forEach((n) => delete co.errors[n]); renderCheckout(); };

function confirmationView() {
  if (!order) return notFoundView();
  return `<section class="wrap section confirm"><span class="confirm__tick">${icon('check')}</span>
    <h1>${t('confirm.title', { name: esc(order.name) })}</h1><p class="label">${t('confirm.order', { number: order.number, date: date(order.date) })}</p>
    <p>${t('confirm.note')}</p><div class="summary">${orderLines(order.lines)}${totalsList(order.totals)}</div><a class="btn" href="#/shop">${t('confirm.cta')}</a></section>`;
}
