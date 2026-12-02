'use strict';
/* ============================================================
   ROUTER
   ============================================================ */
let firstPaint = true;
function route() {
  const [, page = '', slug] = (location.hash || '#/').split('/');
  const product = page === 'product' && products.find((p) => p.slug === slug);
  const views = { '': homeView, shop: shopView, objects: objectsView, about: aboutView, checkout: checkoutView, confirmation: confirmationView };
  scope = page === 'objects' ? (p) => p.kind === 'object' : () => true;
  if (page !== 'checkout') co = co.busy ? freshCheckout() : co;
  const view = product ? () => productView(product) : Object.hasOwn(views, page) ? views[page] : notFoundView;
  $('#main').innerHTML = view();
  const titles = { '': t('title.home'), shop: t('nav.shop'), objects: t('nav.objects'), about: t('nav.about'), checkout: t('checkout.title'), confirmation: t('checkout.title') };
  document.title = `${product ? loc(product.name) : titles[page] ?? t('notFound.title')} — ${CONFIG.storeName}`;
  renderResults();
  if (product) bindGallery();
}
function navigate() {
  $$('dialog[open]').forEach((d) => d.close());
  filters = noFilters(); pdp = null;
  route();
  renderHeader(); renderFooter();
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (!firstPaint) $('#main').focus({ preventScroll: true });
}

/* ============================================================
   LANGUAGE — everything re-renders in place, no reload
   ============================================================ */
function renderAll() {
  document.documentElement.lang = lang;
  $('.skip').textContent = t('a11y.skip');
  const k = document.activeElement?.dataset.k;
  renderHeader(); renderFooter(); route();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  $('#toasts').innerHTML = '';
  if (k) $(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
}

/* ============================================================
   EVENTS (delegated)
   ============================================================ */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  if (el.dataset.a === 'skip') { e.preventDefault(); $('#main').focus(); return; }
  ACTIONS[el.dataset.a]?.(el, e);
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
  if (el.id === 'q') renderHits();
  else if (el.matches('[data-f]')) onFilterInput(el);
  else if (el.matches('[data-co]')) onCheckoutInput(el);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('[data-lang]')) { lang = Store.state.lang = el.value; Store.commit(); renderAll(); }
  else if (el.matches('[data-sort]')) { sort = el.value; renderResults(); }
  else if (el.matches('[data-pdp]')) {
    pdp[el.dataset.pdp] = el.value; pdp.error = false;
    if (el.dataset.pdp === 'color') pdp.shot = 0;
    renderProduct();
  }
});
document.addEventListener('focusout', (e) => {
  const el = e.target;
  // validate on leaving a filled field; empty ones wait for submit
  if (el.matches?.('[data-co]') && el.value && el.isConnected) showError(el.name, validateField(el.name, el.value));
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.form === 'checkout') submitCheckout();
  if (form.dataset.form === 'promo') { promoError = !Store.setPromo(form.code.value); if (promoError) renderCart(); }
});
document.addEventListener('animationend', (e) => e.target.classList?.remove('beat'));
$('#cart').addEventListener('close', () => { promoError = false; });
addEventListener('scroll', () => $('#header').classList.toggle('is-scrolled', scrollY > 8), { passive: true });
addEventListener('hashchange', navigate);
// keep two open tabs in sync
addEventListener('storage', (e) => { if (e.key === CONFIG.storageKey) { Store.state = loadState(); lang = Store.state.lang; renderAll(); } });

Store.subscribe(() => {
  promoError = false;
  updateCounts();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  renderProduct();
  renderCheckout();
  $$('.card [data-a="wish"]').forEach((b) => {
    const on = Store.state.wish.includes(b.dataset.id);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `${t(on ? 'product.wishRemove' : 'product.wishAdd')}: ${loc(byId(b.dataset.id).name)}`);
  });
});

/* ============================================================
   BOOT — brief skeleton on the very first paint
   ============================================================ */
lang = Store.state.lang;
document.documentElement.lang = lang;
$('.skip').textContent = t('a11y.skip');
renderHeader();
$('#main').innerHTML = `<div class="wrap section" aria-hidden="true"><ul class="grid">${'<li class="skeleton"><span></span><i></i><i></i></li>'.repeat(6)}</ul></div>`;
setTimeout(() => { navigate(); firstPaint = false; }, 450);
