'use strict';
/* ============================================================
   CATALOG — the product list. Seeded from data.js, edited in the
   Studio, saved in this browser and (optionally) in Firestore so
   every device sees the same catalog.
   ============================================================ */
const clone = (x) => structuredClone(x);
const Catalog = {
  list: [],
  subs: new Set(),
  mode: 'local', // 'local' | 'cloud' | 'offline'
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG.catalogKey));
      this.list = Array.isArray(saved?.products) ? saved.products.filter(Catalog.valid) : clone(SEED);
    } catch { this.list = clone(SEED); }
  },
  valid: (p) => p && typeof p.id === 'string' && CATS.includes(p.category) && Number.isFinite(p.price) && Array.isArray(p.images),
  get: (id) => Catalog.list.find((p) => p.id === id),
  visible: () => Catalog.list.filter((p) => !p.hidden),
  subscribe(fn) { this.subs.add(fn); },
  persist() {
    try { localStorage.setItem(CONFIG.catalogKey, JSON.stringify({ products: this.list, at: Date.now() })); } catch { toast('Storage is full: remove some uploaded photos.'); }
    this.subs.forEach((fn) => fn());
  },
  /** Create or replace one product. */
  async put(p) {
    const i = this.list.findIndex((x) => x.id === p.id);
    if (i < 0) this.list.unshift(p); else this.list[i] = p;
    this.persist();
    await Cloud.put(p);
  },
  async remove(id) {
    this.list = this.list.filter((p) => p.id !== id);
    this.persist();
    await Cloud.remove(id);
  },
  async reset() {
    const old = this.list.map((p) => p.id);
    this.list = clone(SEED);
    this.persist();
    await Cloud.replaceAll(old, this.list);
  },
};

/* Firestore over plain REST: one document per product, holding its JSON.
   ponytail: last write wins and other devices poll every 15 s; use the SDK's live listeners if this goes real. */
const Cloud = {
  get base() { const c = CONFIG.cloud; return c.projectId && `https://firestore.googleapis.com/v1/projects/${c.projectId}/databases/(default)/documents/${c.collection}`; },
  async call(path, opts) {
    const res = await fetch(this.base + path, { ...opts, headers: { 'Content-Type': 'application/json' } });
    if (!res.ok) throw new Error(`Firestore ${res.status}`);
    return res.status === 204 ? null : res.json();
  },
  doc: (p) => JSON.stringify({ fields: { json: { stringValue: JSON.stringify(p) } } }),
  async pull() {
    if (!this.base) return;
    try {
      const docs = [];
      let page = '';
      do {
        const r = await this.call(`?pageSize=300${page ? `&pageToken=${page}` : ''}`);
        docs.push(...(r.documents || []));
        page = r.nextPageToken;
      } while (page);
      if (!docs.length) { await Promise.all(Catalog.list.map((p) => this.put(p))); Catalog.mode = 'cloud'; return; } // first run: upload the seed
      const list = docs.map((d) => { try { return JSON.parse(d.fields.json.stringValue); } catch { return null; } }).filter(Catalog.valid);
      const order = new Map(SEED.map((p, i) => [p.id, i]));
      list.sort((a, b) => (b.created || 0) - (a.created || 0) || (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1));
      Catalog.mode = 'cloud';
      if (JSON.stringify(list) !== JSON.stringify(Catalog.list)) { Catalog.list = list; Catalog.persist(); }
    } catch { Catalog.mode = 'offline'; }
    Catalog.subs.forEach((fn) => fn());
  },
  async put(p) {
    if (!this.base || Catalog.mode === 'offline') return;
    try { await this.call(`/${encodeURIComponent(p.id)}`, { method: 'PATCH', body: this.doc(p) }); } catch { Catalog.mode = 'offline'; }
  },
  async remove(id) {
    if (!this.base || Catalog.mode === 'offline') return;
    try { await this.call(`/${encodeURIComponent(id)}`, { method: 'DELETE' }); } catch { Catalog.mode = 'offline'; }
  },
  async replaceAll(oldIds, list) {
    await Promise.all(oldIds.filter((id) => !list.some((p) => p.id === id)).map((id) => this.remove(id)));
    await Promise.all(list.map((p) => this.put(p)));
  },
};

/* ============================================================
   STATE — cart, wishlist, coupon, preferences, demo account, orders
   ============================================================ */
const byId = (id) => Catalog.get(id);
const lineKey = (l) => `${l.id}|${l.size ?? ''}`;

function loadState() {
  const blank = { lang: CONFIG.defaultLang, currency: CONFIG.defaultCurrency, cart: [], wish: [], promo: null, ship: 'standard', user: null, orders: [], recent: [] };
  try {
    const s = { ...blank, ...JSON.parse(localStorage.getItem(CONFIG.storageKey)) };
    // storage is user-editable: keep only well-formed values
    s.cart = (Array.isArray(s.cart) ? s.cart : []).filter((l) => l && typeof l.id === 'string' && l.qty >= 1).map((l) => ({ id: l.id, size: typeof l.size === 'string' ? l.size : null, qty: Math.floor(l.qty) }));
    s.wish = (Array.isArray(s.wish) ? s.wish : []).filter((x) => typeof x === 'string');
    s.orders = Array.isArray(s.orders) ? s.orders.slice(0, 20) : [];
    s.recent = (Array.isArray(s.recent) ? s.recent : []).filter((x) => typeof x === 'string').slice(0, 5);
    if (!Object.hasOwn(CONFIG.currencies, s.currency)) s.currency = CONFIG.defaultCurrency;
    if (!Object.hasOwn(LANGS, s.lang)) s.lang = CONFIG.defaultLang;
    if (!Object.hasOwn(CONFIG.promoCodes, s.promo)) s.promo = null;
    if (!Object.hasOwn(CONFIG.shipping, s.ship)) s.ship = 'standard';
    if (!(s.user && typeof s.user.email === 'string')) s.user = null;
    return s;
  } catch { return blank; }
}

const Store = {
  state: loadState(),
  subs: new Set(),
  subscribe(fn) { this.subs.add(fn); },
  commit() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.state)); } catch { /* private mode */ }
    this.subs.forEach((fn) => fn(this.state));
  },
  /** Drop lines whose product was deleted or changed in the Studio. */
  prune() {
    const used = {};
    const cart = this.state.cart.filter((l) => {
      const p = byId(l.id);
      if (!p || p.hidden || !(p.sizes?.length ? p.sizes.includes(l.size) : !l.size)) return false;
      l.qty = Math.min(l.qty, p.stock - (used[l.id] || 0));
      used[l.id] = (used[l.id] || 0) + l.qty;
      return l.qty >= 1;
    });
    const wish = this.state.wish.filter((id) => byId(id) && !byId(id).hidden);
    if (cart.length !== this.state.cart.length || wish.length !== this.state.wish.length || cart.some((l, i) => l.qty !== this.state.cart[i].qty)) {
      Object.assign(this.state, { cart, wish });
      this.commit();
    }
  },
  inCart(id) { return this.state.cart.reduce((n, l) => n + (l.id === id ? l.qty : 0), 0); },
  count() { return this.state.cart.reduce((n, l) => n + l.qty, 0); },
  /** Returns how many units were actually added (stock-capped). */
  add(id, size, qty = 1) {
    const n = Math.min(qty, byId(id).stock - this.inCart(id));
    if (n <= 0) return 0;
    const line = { id, size: size || null, qty: n };
    const found = this.state.cart.find((l) => lineKey(l) === lineKey(line));
    if (found) found.qty += n; else this.state.cart.push(line);
    this.commit();
    return n;
  },
  setQty(key, qty) {
    const l = this.state.cart.find((x) => lineKey(x) === key);
    if (!l) return;
    l.qty = Math.max(1, Math.min(qty, byId(l.id).stock - (this.inCart(l.id) - l.qty)));
    this.commit();
  },
  remove(key) { this.state.cart = this.state.cart.filter((l) => lineKey(l) !== key); this.commit(); },
  toggleWish(id) {
    const on = !this.state.wish.includes(id);
    this.state.wish = on ? [...this.state.wish, id] : this.state.wish.filter((x) => x !== id);
    this.commit();
    return on;
  },
  setPromo(code) {
    const c = code.trim().toUpperCase();
    if (!Object.hasOwn(CONFIG.promoCodes, c)) return false;
    this.state.promo = c; this.commit(); return true;
  },
  /** USD, computed in cents to avoid float drift. */
  totals(lines = this.state.cart, ship = this.state.ship) {
    const sub = lines.reduce((n, l) => n + Math.round((byId(l.id)?.price ?? l.price ?? 0) * 100) * l.qty, 0);
    const promo = CONFIG.promoCodes[this.state.promo] || {};
    const discount = Math.round(sub * (promo.percent || 0) / 100);
    const free = !sub || (ship === 'standard' && (promo.freeShipping || sub >= CONFIG.freeShippingThreshold * 100));
    const shipping = free ? 0 : CONFIG.shipping[ship] * 100;
    return {
      subtotal: sub / 100, discount: discount / 100, shipping: shipping / 100, total: (sub - discount + shipping) / 100,
      toFree: sub >= CONFIG.freeShippingThreshold * 100 || promo.freeShipping ? 0 : (CONFIG.freeShippingThreshold * 100 - sub) / 100,
    };
  },
};
