'use strict';
/* ============================================================
   STATE — cart + wishlist + language, persisted, with pub/sub
   ============================================================ */
const byId = (id) => products.find((p) => p.id === id);
const lineKey = (l) => `${l.id}|${l.color}|${l.size ?? ''}`;

function loadState() {
  const blank = { lang: CONFIG.defaultLang, cart: [], wish: [], promo: null };
  try {
    const s = { ...blank, ...JSON.parse(localStorage.getItem(CONFIG.storageKey)) };
    // storage is user-editable: drop anything the catalog no longer recognises
    s.cart = (Array.isArray(s.cart) ? s.cart : []).filter((l) => {
      const p = l && byId(l.id);
      return p && p.colors.some((c) => c.id === l.color) && (p.sizes ? p.sizes.includes(l.size) : !l.size) && l.qty >= 1;
    });
    const used = {};
    s.cart = s.cart.filter((l) => {
      l.qty = Math.min(Math.floor(l.qty), byId(l.id).stock - (used[l.id] || 0));
      used[l.id] = (used[l.id] || 0) + Math.max(l.qty, 0);
      return l.qty > 0;
    });
    s.wish = (Array.isArray(s.wish) ? s.wish : []).filter(byId);
    if (!Object.hasOwn(CONFIG.languages, s.lang)) s.lang = CONFIG.defaultLang;
    if (!Object.hasOwn(CONFIG.promoCodes, s.promo)) s.promo = null;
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
  /** Units of a product already in the cart, across all variants. */
  inCart(id) { return this.state.cart.reduce((n, l) => n + (l.id === id ? l.qty : 0), 0); },
  count() { return this.state.cart.reduce((n, l) => n + l.qty, 0); },
  /** Returns how many units were actually added (stock-capped). */
  add(id, colorId, size, qty = 1) {
    const n = Math.min(qty, byId(id).stock - this.inCart(id));
    if (n <= 0) return 0;
    const line = { id, color: colorId, size: size || null, qty: n };
    const found = this.state.cart.find((l) => lineKey(l) === lineKey(line));
    if (found) found.qty += n; else this.state.cart.push(line);
    this.commit();
    return n;
  },
  setQty(key, qty) {
    const l = this.state.cart.find((x) => lineKey(x) === key);
    if (!l) return;
    const max = byId(l.id).stock - (this.inCart(l.id) - l.qty);
    l.qty = Math.max(1, Math.min(qty, max));
    this.commit();
  },
  remove(key) { this.state.cart = this.state.cart.filter((l) => lineKey(l) !== key); this.commit(); },
  toggleWish(id) {
    const w = this.state.wish;
    const on = !w.includes(id);
    this.state.wish = on ? [...w, id] : w.filter((x) => x !== id);
    this.commit();
    return on;
  },
  setPromo(code) {
    const c = code.trim().toUpperCase();
    if (!Object.hasOwn(CONFIG.promoCodes, c)) return false;
    this.state.promo = c; this.commit(); return true;
  },
  /** All money maths in cents to avoid float drift. */
  totals() {
    const sub = this.state.cart.reduce((n, l) => n + Math.round(byId(l.id).price * 100) * l.qty, 0);
    const promo = CONFIG.promoCodes[this.state.promo] || {};
    const discount = Math.round(sub * (promo.percent || 0) / 100);
    const free = !sub || promo.freeShipping || sub >= CONFIG.freeShippingThreshold * 100;
    const shipping = free ? 0 : CONFIG.flatShipping * 100;
    return {
      subtotal: sub / 100, discount: discount / 100, shipping: shipping / 100, total: (sub - discount + shipping) / 100,
      toFree: free ? 0 : (CONFIG.freeShippingThreshold * 100 - sub) / 100,
    };
  },
};
