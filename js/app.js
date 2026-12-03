'use strict';
/* ============================================================
   ROUTER — #/ shop · #/c/<cat> · #/s/<query> · #/p/<id>
            #/checkout · #/done · #/studio[/<id>|/new]
   ============================================================ */
const route = () => {
  const [, page = '', ...rest] = (location.hash || '#/').split('/');
  return { page, arg: decodeURIComponent(rest.join('/')) };
};
const notFound = () => `<section class="wrap narrow">${emptyState('search', t('notFound'), keepShopping())}</section>`;
function viewFor({ page, arg }) {
  if (page === 'p') { const p = byId(arg); return p && !p.hidden ? [productView(p), pname(p)] : [notFound(), t('notFound')]; }
  if (page === 'c') return CATS.includes(arg) ? [shopView({ cat: arg }), cname(arg)] : [notFound(), t('notFound')];
  if (page === 's') return [shopView({ q: arg }), arg];
  if (page === 'checkout') return [checkoutView(), t('checkout')];
  if (page === 'done') return [doneView() || shopView(), t('thanks')];
  if (page === 'studio') return [studioView(), 'Studio'];
  if (page === '') return [shopView(), t('heroTitle')];
  return [notFound(), t('notFound')];
}
function render() {
  const r = route();
  const [html, title] = viewFor(r);
  morph($('#main'), html);
  document.body.dataset.page = r.page || 'shop';
  document.title = `${title} · ${CONFIG.storeName}`;
  if (r.page === 's') $('#q').value = r.arg;
  reveal();
}
let shopScroll = 0;
let current = location.hash;
function navigate() {
  const next = location.hash;
  if (!next.startsWith('#/') && next !== '') return; // in-page anchors
  $$('dialog[open]').forEach((d) => d.id !== 'chat' && d.close());
  closeSuggest();
  const wasShop = /^#?\/?$/.test(current) || current === '#/';
  if (wasShop) shopScroll = scrollY;
  current = next;
  if (!next.startsWith('#/p/')) pdp = null;
  co.declined = false; studio.confirm = null;
  const r = route();
  const update = () => {
    render();
    scrollTo({ top: (next === '#/' || next === '') && wasShop === false ? shopScroll : 0, behavior: 'instant' });
    $('#main').focus({ preventScroll: true });
  };
  if (!document.startViewTransition || calm()) update();
  else document.startViewTransition(update).ready.catch(() => {});
  if (r.page === 'studio' && r.arg) openEditor(r.arg);
}

/* ============================================================
   LANGUAGE & CURRENCY — re-render in place
   ============================================================ */
function applyPrefs() {
  lang = Store.state.lang;
  currency = Store.state.currency;
  document.documentElement.lang = L().locale;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
function renderAll() {
  applyPrefs();
  renderHeader(); render();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  if ($('#auth').open) renderAuth();
  if ($('#chat').open) renderChat();
}

/* ============================================================
   EVENTS (delegated)
   ============================================================ */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (el) ACTIONS[el.dataset.a]?.(el, e);
  if (!e.target.closest('.search')) closeSuggest();
});
document.addEventListener('focusin', (e) => { if (e.target.id === 'q') suggestions(); });
document.addEventListener('keydown', (e) => {
  if (e.target.id === 'q') suggestKeys(e);
  if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable]') && !$('dialog[open]:modal')) { e.preventDefault(); $('#q').focus(); }
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'q') suggestions();
  else if (el.matches('[data-co]')) onCheckoutInput(el);
  else if (el.matches('[data-studio-q]')) { studio.q = el.value; renderStudio(); }
  else if (el.closest('#editor') && el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); el.parentElement.querySelector('.error')?.remove(); delete studio.errors[el.name]; }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('[data-sort]')) { view.sort = el.value; render(); }
  else if (el.matches('[data-size]')) { pdp.size = el.value; pdp.error = false; renderProduct(); }
  else if (el.matches('[data-ship]')) { Store.state.ship = el.value; Store.commit(); }
  else if (el.matches('[data-studio-cat]')) { studio.cat = el.value; renderStudio(); }
  else if (el.matches('[data-st-sizes]')) { readEditor(); renderEditor(); }
  else if (el.matches('[data-st-upload]')) uploadImages(el);
  else if (el.matches('[data-st-import]')) importCatalog(el);
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const kind = form.dataset.form;
  if (kind === 'search') runSearch($('#q').value);
  else if (kind === 'checkout') submitCheckout();
  else if (kind === 'promo') { promoError = !Store.setPromo(form.code.value); if (promoError) renderCart(); }
  else if (kind === 'auth') submitAuth(form);
  else if (kind === 'chat') submitChat(form);
  else if (kind === 'product') ACTIONS['st-save']();
});
document.addEventListener('scroll', (e) => { if (e.target.id === 'track') syncThumbs(); }, true);
$('#cart').addEventListener('close', () => { promoError = false; });
$('#chat').addEventListener('close', () => $('#chat-fab').setAttribute('aria-expanded', 'false'));
$('#editor').addEventListener('close', () => { if (location.hash.startsWith('#/studio/')) history.replaceState(null, '', '#/studio'); current = '#/studio'; });
// closedby="any" fallback (Safari): a click on the backdrop closes the dialog
if (!('closedBy' in HTMLDialogElement.prototype)) {
  $$('dialog[closedby="any"]').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
}
addEventListener('hashchange', navigate);
addEventListener('storage', (e) => {
  if (e.key === CONFIG.storageKey) { Store.state = loadState(); renderAll(); }
  if (e.key === CONFIG.catalogKey) { Catalog.load(); Catalog.subs.forEach((fn) => fn()); }
});

/* Any state change: patch only what shows it. */
Store.subscribe(() => {
  promoError = false;
  updateCounts();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
  if ($('#auth').open) renderAuth();
  renderProduct();
  renderCheckout();
});
/* Studio edits (here, in another tab, or from the cloud) go live. */
Catalog.subscribe(() => {
  Store.prune();
  const r = route();
  if (r.page !== 'checkout' && r.page !== 'done') render();
  if ($('#cart').open) renderCart();
  if ($('#wish').open) renderWish();
});

/* ============================================================
   BOOT
   ============================================================ */
applyPrefs();
Catalog.load();
Store.prune();
renderHeader();
render();
if (route().page === 'studio' && route().arg) openEditor(route().arg);
Cloud.pull();
setInterval(() => { if (!document.hidden && Catalog.mode !== 'local') Cloud.pull(); }, 15000);
addEventListener('focus', () => { if (Catalog.mode !== 'local') Cloud.pull(); });
