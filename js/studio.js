'use strict';
/* ============================================================
   STUDIO — the owner's editor. Create, edit, hide, duplicate and
   delete products; changes go live in the shop straight away.
   Open to anyone on purpose: it's a demo. (Owner-facing, English.)
   ============================================================ */
const studio = { q: '', cat: 'all', edit: null, errors: {}, confirm: null };
const SIZE_PRESETS = { none: null, apparel: APPAREL, shoes: SHOES };
const syncLabel = () => ({
  cloud: [icon('cloud'), 'Synced to the cloud', 'ok'],
  offline: [icon('device'), 'Cloud unreachable · saved in this browser', 'warn'],
  local: [icon('device'), 'Saved in this browser', ''],
})[Catalog.mode];

function studioView() {
  const q = fold(studio.q);
  const list = Catalog.list.filter((p) => (studio.cat === 'all' || p.category === studio.cat) && (!q || fold(`${pname(p)} ${p.id}`).includes(q)));
  const [ic, label, tone] = syncLabel();
  return `<section class="wrap studio">
    <header class="studio__head"><div><p class="eyebrow">Studio</p><h1>Products</h1><p class="muted">${num(Catalog.list.length)} products · ${num(Catalog.list.filter((p) => p.hidden).length)} hidden</p></div>
      <div class="studio__actions"><span class="sync sync--${tone}">${ic}${label}</span><a class="btn btn--ghost" href="#/">View store</a><a class="btn" href="#/studio/new">${icon('plus')}New product</a></div></header>
    <div class="studio__bar"><label class="search__box search__box--plain">${icon('search')}<input type="search" data-studio-q value="${esc(studio.q)}" placeholder="Search products" aria-label="Search products"></label>
      <label class="select"><select data-studio-cat aria-label="Category"><option value="all">All categories</option>${CATS.map((c) => `<option value="${c}" ${studio.cat === c ? 'selected' : ''}>${LANGS.en.cats[c]}</option>`).join('')}</select>${icon('down')}</label></div>
    ${list.length ? `<ul class="rows">${list.map((p) => `<li class="row ${p.hidden ? 'row--hidden' : ''}" data-key="${esc(p.id)}">
      <a class="row__main" href="#/studio/${encodeURIComponent(p.id)}">${picture(p.images[0] || '', '')}<span class="row__name"><b>${esc(pname(p))}</b><small>${LANGS.en.cats[p.category]}${p.hidden ? ' · Hidden' : ''}${off(p) ? ' · On sale' : ''}</small></span></a>
      <span class="row__price">${price(p)}</span><span class="row__stock ${p.stock <= 0 ? 'error' : p.stock <= 5 ? 'warn' : ''}">${num(p.stock)} in stock</span>
      <span class="row__tools">${studio.confirm === p.id
        ? `<span class="confirm">Delete?</span><button type="button" class="btn btn--sm btn--danger" data-a="st-delete" data-id="${esc(p.id)}">Delete</button><button type="button" class="btn btn--sm btn--ghost" data-a="st-cancel">Cancel</button>`
        : `<button type="button" class="iconbtn iconbtn--sm" data-a="st-hide" data-id="${esc(p.id)}" aria-label="${p.hidden ? 'Show' : 'Hide'} ${esc(pname(p))}" title="${p.hidden ? 'Show in shop' : 'Hide from shop'}">${icon(p.hidden ? 'eyeOff' : 'eye')}</button>
        <button type="button" class="iconbtn iconbtn--sm" data-a="st-dup" data-id="${esc(p.id)}" aria-label="Duplicate ${esc(pname(p))}" title="Duplicate">${icon('copy')}</button>
        <a class="iconbtn iconbtn--sm" href="#/studio/${encodeURIComponent(p.id)}" aria-label="Edit ${esc(pname(p))}" title="Edit">${icon('edit')}</a>
        <button type="button" class="iconbtn iconbtn--sm" data-a="st-ask" data-id="${esc(p.id)}" aria-label="Delete ${esc(pname(p))}" title="Delete">${icon('trash')}</button>`}</span></li>`).join('')}</ul>` : emptyState('search', 'No products match.')}
    <footer class="studio__foot"><button type="button" class="linkbtn" data-a="st-export">${icon('share')}Export JSON</button>
      <label class="linkbtn">${icon('upload')}Import JSON<input type="file" accept="application/json,.json" data-st-import hidden></label>
      ${studio.confirm === '__reset' ? `<span class="confirm">Restore the original demo catalog? Your changes will be lost.</span><button type="button" class="btn btn--sm btn--danger" data-a="st-reset">Restore</button><button type="button" class="btn btn--sm btn--ghost" data-a="st-cancel">Cancel</button>` : `<button type="button" class="linkbtn" data-a="st-ask" data-id="__reset">${icon('returns')}Reset demo catalog</button>`}</footer>
  </section>`;
}

/* ── Editor ── */
const blank = () => ({ id: '', name: '', desc: '', category: 'home', price: 0, was: null, stock: 10, sizes: null, images: [], rating: 0, reviews: 0, created: Date.now() });
function openEditor(id) {
  const p = id === 'new' ? blank() : byId(id);
  if (!p) { location.hash = '#/studio'; return; }
  studio.edit = { ...clone(p), name: typeof p.name === 'string' ? p.name : (LANGS.en.names[p.id] || ''), isNew: id === 'new', sizeMode: !p.sizes?.length ? 'none' : JSON.stringify(p.sizes) === JSON.stringify(APPAREL) ? 'apparel' : JSON.stringify(p.sizes) === JSON.stringify(SHOES) ? 'shoes' : 'custom' };
  studio.errors = {};
  renderEditor();
  if (!$('#editor').open) $('#editor').showModal();
}
const ferr = (n) => (studio.errors[n] ? `<p class="error" id="se-${n}">${studio.errors[n]}</p>` : '');
const inv = (n) => (studio.errors[n] ? `aria-invalid="true" aria-describedby="se-${n}"` : '');
function renderEditor() {
  const e = studio.edit;
  morph($('#editor'), `<header class="sheet__head"><h2 id="editor-title">${e.isNew ? 'New product' : 'Edit product'}</h2><button type="button" class="iconbtn" data-a="close" aria-label="Close">${icon('close')}</button></header>
  <form class="sheet__body editor" data-form="product" novalidate>
    <section class="editor__group"><h3>Photos</h3>
      <ul class="shots">${e.images.map((src, i) => `<li data-key="${esc(src.slice(-40))}${i}">${picture(src, `Photo ${i + 1}`)}${i === 0 ? '<span class="shots__cover">Cover</span>' : ''}
        <span class="shots__tools"><button type="button" data-a="st-img" data-op="left" data-i="${i}" aria-label="Move photo ${i + 1} earlier" ${i === 0 ? 'disabled' : ''}>${icon('prev')}</button><button type="button" data-a="st-img" data-op="right" data-i="${i}" aria-label="Move photo ${i + 1} later" ${i === e.images.length - 1 ? 'disabled' : ''}>${icon('next')}</button><button type="button" data-a="st-img" data-op="del" data-i="${i}" aria-label="Remove photo ${i + 1}">${icon('trash')}</button></span></li>`).join('')}
        <li class="shots__add"><label>${icon('upload')}<span>Upload</span><input type="file" accept="image/*" multiple data-st-upload hidden></label></li></ul>
      <div class="inline"><input data-st-url type="url" placeholder="…or paste an image URL" aria-label="Image URL"><button type="button" class="btn btn--sm btn--ghost" data-a="st-url">${icon('link')}Add</button></div>${ferr('images')}</section>
    <section class="editor__group"><h3>Details</h3>
      <div class="field"><label for="se-name-i">Name</label><input id="se-name-i" name="name" value="${esc(e.name)}" required ${inv('name')}>${ferr('name')}</div>
      <div class="field"><label for="se-desc-i">Description</label><textarea id="se-desc-i" name="desc" rows="4">${esc(e.desc)}</textarea></div>
      <div class="field"><label for="se-cat-i">Category</label><span class="select select--field"><select id="se-cat-i" name="category">${CATS.map((c) => `<option value="${c}" ${e.category === c ? 'selected' : ''}>${LANGS.en.cats[c]}</option>`).join('')}</select>${icon('down')}</span></div></section>
    <section class="editor__group"><h3>Price & stock</h3><div class="fields">
      <div class="field"><label for="se-price-i">Price (USD)</label><input id="se-price-i" name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${e.price || ''}" ${inv('price')}>${ferr('price')}</div>
      <div class="field"><label for="se-was-i">Compare-at price</label><input id="se-was-i" name="was" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Optional · puts it on sale" value="${e.was ?? ''}" ${inv('was')}>${ferr('was')}</div>
      <div class="field"><label for="se-stock-i">Stock</label><input id="se-stock-i" name="stock" type="number" min="0" step="1" inputmode="numeric" value="${e.stock}" ${inv('stock')}>${ferr('stock')}</div></div></section>
    <section class="editor__group"><h3>Sizes</h3><div class="options options--row">${[['none', 'No sizes'], ['apparel', 'XS – XL'], ['shoes', '40 – 44'], ['custom', 'Custom']].map(([v, l]) => `<label class="option"><input type="radio" name="sizeMode" value="${v}" ${e.sizeMode === v ? 'checked' : ''} data-st-sizes><span>${l}</span></label>`).join('')}</div>
      ${e.sizeMode === 'custom' ? `<div class="field"><label for="se-sizes-i">Sizes, separated by commas</label><input id="se-sizes-i" name="sizes" value="${esc((e.sizes || []).join(', '))}" placeholder="S, M, L" ${inv('sizes')}>${ferr('sizes')}</div>` : ''}</section>
    <section class="editor__group"><label class="switch"><input type="checkbox" name="visible" ${e.hidden ? '' : 'checked'}><span></span>Visible in the shop</label></section>
  </form>
  <footer class="sheet__foot editor__foot">${e.isNew ? '' : `<button type="button" class="btn btn--ghost btn--danger-text" data-a="st-ask-editor">${icon('trash')}Delete</button>`}
    <span class="grow"></span><button type="button" class="btn btn--ghost" data-a="close">Cancel</button><button type="button" class="btn" data-a="st-save">${icon('check')}Save</button></footer>`);
}
/** Copy the form's current values into the draft so re-renders keep them. */
function readEditor() {
  const f = $('#editor form');
  if (!f) return;
  const e = studio.edit, v = (n) => f.elements[n]?.value ?? '';
  Object.assign(e, { name: v('name').trim(), desc: v('desc').trim(), category: v('category'), price: v('price'), was: v('was'), stock: v('stock'), hidden: !f.elements.visible.checked });
  e.sizeMode = f.querySelector('[name="sizeMode"]:checked')?.value || 'none';
  if (f.elements.sizes) e.sizes = v('sizes').split(',').map((s) => s.trim()).filter(Boolean);
}
function validateProduct(e) {
  const err = {}, price = +e.price, was = e.was === '' || e.was == null ? null : +e.was, stock = +e.stock;
  if (!e.name) err.name = 'Give the product a name.';
  if (!(price > 0)) err.price = 'Enter a price above 0.';
  if (was !== null && !(was > price)) err.was = 'Must be higher than the price (or leave empty).';
  if (!Number.isInteger(stock) || stock < 0) err.stock = 'Enter a whole number, 0 or more.';
  if (!e.images.length) err.images = 'Add at least one photo.';
  if (e.sizeMode === 'custom' && !e.sizes?.length) err.sizes = 'Add at least one size.';
  return err;
}
ACTIONS['st-save'] = async () => {
  readEditor();
  const e = studio.edit;
  studio.errors = validateProduct(e);
  if (Object.keys(studio.errors).length) { renderEditor(); $('#editor [aria-invalid], #editor .error')?.scrollIntoView({ block: 'center' }); $('#editor [aria-invalid]')?.focus(); return; }
  const id = e.id || `${fold(e.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'item'}-${Math.random().toString(36).slice(2, 6)}`;
  const seedName = LANGS.en.names[id];
  const p = {
    id, category: e.category, price: Math.round(+e.price * 100) / 100, was: e.was === '' || e.was == null ? null : Math.round(+e.was * 100) / 100,
    stock: +e.stock, sizes: e.sizeMode === 'custom' ? e.sizes : SIZE_PRESETS[e.sizeMode], images: e.images, desc: e.desc,
    rating: e.rating || 0, reviews: e.reviews || 0, created: e.created || Date.now(), hidden: e.hidden || undefined,
  };
  if (e.name !== seedName) p.name = e.name; // an edited name replaces the translations
  $('#editor').close();
  await Catalog.put(p);
  toast(e.isNew ? 'Product created' : 'Changes saved', { a: 'st-view', label: 'View' });
  studio.lastSaved = id;
};
ACTIONS['st-view'] = () => { location.hash = `#/p/${encodeURIComponent(studio.lastSaved)}`; };
ACTIONS['st-img'] = (el) => {
  readEditor();
  const imgs = studio.edit.images, i = +el.dataset.i;
  if (el.dataset.op === 'del') imgs.splice(i, 1);
  else { const j = el.dataset.op === 'left' ? i - 1 : i + 1; [imgs[i], imgs[j]] = [imgs[j], imgs[i]]; }
  renderEditor();
};
ACTIONS['st-url'] = () => {
  readEditor();
  const input = $('[data-st-url]');
  const url = input.value.trim();
  if (!/^(https?:\/\/|assets\/)/.test(url)) { studio.errors.images = 'Paste a full image link starting with https://'; renderEditor(); return; }
  studio.edit.images.push(url); delete studio.errors.images;
  renderEditor();
};
/** Shrinks an uploaded photo to max 900 px WebP so it fits in storage. */
const shrink = (file) => new Promise((res, rej) => {
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width, im.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(im.width * k), height: Math.round(im.height * k) });
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(im.src);
    res(c.toDataURL('image/webp', 0.8));
  };
  im.onerror = rej;
  im.src = URL.createObjectURL(file);
});
async function uploadImages(input) {
  readEditor();
  for (const f of [...input.files].filter((x) => x.type.startsWith('image/')).slice(0, 8)) {
    try { studio.edit.images.push(await shrink(f)); } catch { toast(`Couldn't read ${f.name}`); }
  }
  delete studio.errors.images;
  renderEditor();
}

/* ── List actions ── */
const renderStudio = () => { if (location.hash.startsWith('#/studio')) morph($('#main'), studioView()); };
ACTIONS['st-hide'] = (el) => { const p = byId(el.dataset.id); Catalog.put({ ...p, hidden: p.hidden ? undefined : true }); toast(p.hidden ? 'Now visible in the shop' : 'Hidden from the shop'); };
ACTIONS['st-dup'] = (el) => {
  const p = clone(byId(el.dataset.id));
  Catalog.put({ ...p, id: `${p.id.replace(/-copy-\w+$/, '')}-copy-${Math.random().toString(36).slice(2, 5)}`, name: `${pname(p)} (copy)`, created: Date.now() });
  toast('Duplicated');
};
ACTIONS['st-ask'] = (el) => { studio.confirm = el.dataset.id; renderStudio(); $('.btn--danger')?.focus(); };
ACTIONS['st-cancel'] = () => { studio.confirm = null; renderStudio(); };
let undo = null;
async function deleteProduct(id) {
  undo = clone(byId(id));
  studio.confirm = null;
  await Catalog.remove(id);
  toast(`Deleted “${pname(undo)}”`, { a: 'st-undo', label: 'Undo' });
}
ACTIONS['st-delete'] = (el) => deleteProduct(el.dataset.id);
ACTIONS['st-ask-editor'] = (el) => {
  if (el.dataset.sure) { $('#editor').close(); deleteProduct(studio.edit.id); return; }
  el.dataset.sure = '1';
  el.innerHTML = `${icon('trash')}Click again to delete`;
};
ACTIONS['st-undo'] = () => { if (undo) Catalog.put(undo); undo = null; };
ACTIONS['st-reset'] = async () => { studio.confirm = null; await Catalog.reset(); toast('Demo catalog restored'); };
ACTIONS['st-export'] = () => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(Catalog.list, null, 2)], { type: 'application/json' })), download: 'demosite-products.json' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
async function importCatalog(input) {
  try {
    const list = JSON.parse(await input.files[0].text());
    if (!Array.isArray(list) || !list.every(Catalog.valid)) throw new Error();
    const old = Catalog.list.map((p) => p.id);
    Catalog.list = list;
    Catalog.persist();
    await Cloud.replaceAll(old, list);
    toast(`Imported ${list.length} products`);
  } catch { toast('That file isn’t a product export.'); }
  input.value = '';
}
