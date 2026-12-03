'use strict';
/* ============================================================
   ROUTER — #/ shop, #/p/<id>, #/checkout, #/done
   ============================================================ */
function render() {
  const [, page = '', id] = (location.hash || '#/').split('/');
  const product = page === 'p' && byId(id);
  $('#main').innerHTML = product ? productView(product) : page === 'checkout' ? checkoutView() : page === 'done' ? doneView() : shopView();
  document.body.dataset.page = product ? 'product' : page || 'shop';
  document.title = `${product ? pname(product) : page === 'checkout' ? t('checkout') : t('bf')} — ${CONFIG.storeName}`;
  const first = product && $('#track img');
  if (first) first.style.viewTransitionName = 'hero';
  renderResults(); showSlide(0); tick(); reveal();
}
let shopScroll = 0;
let current = location.hash;
function navigate() {
  $$('dialog[open]').forEach((d) => d.close());
  if (!current || current === '#/') shopScroll = scrollY;
  current = location.hash;
  pdp = null; co.declined = false;
  const update = () => {
    render();
    scrollTo({ top: current === '#/' ? shopScroll : 0, behavior: 'instant' });
    $('#main').focus({ preventScroll: true });
    if (current === '#/done' && order) rain(44);
  };
  if (!document.startViewTransition || calm()) { update(); return; }
  const vt = document.startViewTransition(update);
  [vt.ready, vt.finished].forEach((p) => p.catch(() => {}));
}

/* ============================================================
   LANGUAGE & CURRENCY — re-render in place
   ============================================================ */
function applyPrefs() {
  lang = Object.hasOwn(LANGS, Store.state.lang) ? Store.state.lang : CONFIG.defaultLang;
  currency = Store.state.currency;
  document.documentElement.lang = LANGS[lang].locale;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
function renderAll() {
  applyPrefs();
  const k = document.activeElement?.dataset.k, y = scrollY;
  $('#toasts').innerHTML = '';
  renderHeader(); render();
  $('.fab').setAttribute('aria-label', t('spin'));
  $$('.reveal').forEach((el) => el.classList.add('in'));
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  if ($('#spin').open) renderSpin();
  scrollTo({ top: y, behavior: 'instant' });
  if (k) $(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
}

/* ============================================================
   EVENTS (delegated)
   ============================================================ */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#/p/"]');
  const pic = link && (link.closest('li') || link).querySelector('img');
  if (pic) { $$('img').forEach((i) => { i.style.viewTransitionName = ''; }); pic.style.viewTransitionName = 'hero'; }
  const el = e.target.closest('[data-a]');
  if (el) ACTIONS[el.dataset.a]?.(el, e);
});
// closedby="any" fallback (Safari): press and release on the backdrop closes the dialog
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  $$('dialog').forEach((d) => {
    let down = false;
    d.addEventListener('pointerdown', (e) => { down = outside(e, d); });
    d.addEventListener('pointerup', (e) => { if (down && outside(e, d)) d.close(); });
  });
}
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'q') {
    view.query = el.value;
    if (document.body.dataset.page !== 'shop') location.hash = '#/';
    else { renderResults(); if (el.value) $('#deals').scrollIntoView({ block: 'start', behavior: 'instant' }); }
  } else if (el.matches('[data-co]')) onCheckoutInput(el);
});
// searching from another page keeps the caret in the box after navigation
addEventListener('hashchange', () => { const typing = document.activeElement?.id === 'q'; navigate(); if (typing) setTimeout(() => $('#q').focus({ preventScroll: true }), 60); });
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('[data-lang]')) { Store.state.lang = el.value; Store.commit(); renderAll(); }
  else if (el.matches('[data-currency]')) { Store.state.currency = el.value; Store.commit(); renderAll(); }
  else if (el.matches('[data-size]')) { pdp.size = el.value; pdp.error = false; renderProduct(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.form === 'checkout') submitCheckout();
  if (form.dataset.form === 'promo') { promoError = !Store.setPromo(form.code.value); if (promoError) renderCart(); }
});
$('#cart').addEventListener('close', () => { promoError = false; });
addEventListener('storage', (e) => { if (e.key === CONFIG.storageKey) { Store.state = loadState(); renderAll(); } });

Store.subscribe(() => {
  promoError = false;
  updateCounts();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  renderProduct();
  renderCheckout();
  $$('.card .heart').forEach((b) => b.setAttribute('aria-pressed', Store.state.wish.includes(b.dataset.id)));
});

// 3D tilt on cards (mouse only)
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest?.('.card');
    if (!c || calm()) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
  });
  document.addEventListener('pointerout', (e) => { const c = e.target.closest?.('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
}
$('.fab').setAttribute('aria-label', t('spin'));

/* ============================================================
   BOOT — brief skeleton, then a coin shower
   ============================================================ */
applyPrefs();
renderHeader();
$('#main').innerHTML = `<ul class="wrap grid" aria-hidden="true">${'<li class="skeleton"></li>'.repeat(10)}</ul>`;
setTimeout(() => { render(); if ((location.hash || '#/') === '#/') rain(); }, 400);
