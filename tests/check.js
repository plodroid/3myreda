// Run: node tests/check.js   (no dependencies)
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
const mem = {};
const ctx = vm.createContext({ process, assert, fs, root, path, structuredClone, setTimeout, console, Intl, localStorage: { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } } });
const src = ['data', 'i18n', 'icons', 'store', 'payment'].map((f) => fs.readFileSync(path.join(root, `js/${f}.js`), 'utf8')).join('\n');
vm.runInContext(`${src}
(async () => {
  // every language has every key, the same {placeholders}, and a name for every product
  for (const [code, l] of Object.entries(LANGS)) {
    for (const k of KEYS) assert.deepEqual(String(l.ui[k]).match(/\\{\\w\\}/g) || [], LANGS.en.ui[k].match(/\\{\\w\\}/g) || [], code + ' ' + k);
    for (const p of SEED) assert(l.names[p.id], code + ' name ' + p.id);
    for (const c of CATS) assert(l.cats[c], code + ' cat ' + c);
    assert(FLAGS[l.flag], code + ' flag');
  }
  for (const c of Object.values(CONFIG.currencies)) assert(FLAGS[c.flag]);
  // photos exist, ids unique
  assert.equal(new Set(SEED.map((p) => p.id)).size, SEED.length);
  for (const p of SEED) { assert(Catalog.valid(p), p.id); for (const f of p.images) assert(fs.existsSync(path.join(root, f)), 'missing ' + f); }
  // every t('key') used in the code exists
  for (const f of fs.readdirSync(path.join(root, 'js'))) {
    for (const m of fs.readFileSync(path.join(root, 'js', f), 'utf8').matchAll(/\\bt\\('(\\w+)'/g)) assert(KEYS.includes(m[1]), f + ': unknown key ' + m[1]);
  }
  // payment helpers
  assert(luhn('4242 4242 4242 4242') && !luhn('4242 4242 4242 4241'));
  assert(futureExpiry('12/26', new Date(2026, 11, 31)) && !futureExpiry('11/26', new Date(2026, 11, 1)));
  assert.equal(validateField('password', '12345'), 'errPass');
  assert.equal(validateField('email', 'a@b.co'), '');
  // cart maths (USD cents) and stock cap
  Catalog.load();
  assert.equal(Store.add('mug', null, 999), byId('mug').stock, 'qty capped at stock');
  Store.state.cart = [];
  Store.add('mug', null, 2);
  assert.deepEqual([Store.totals().subtotal, Store.totals().shipping, Store.totals().total], [24, 5, 29]);
  assert(Store.setPromo('demo10') && Store.totals().total === 26.6);
  assert.equal(Store.totals(Store.state.cart, 'express').shipping, 12);
  assert(!Store.setPromo('toString'));
  // editing the catalog prunes carts
  Catalog.list = Catalog.list.filter((p) => p.id !== 'mug');
  Store.prune();
  assert.equal(Store.state.cart.length, 0, 'deleted product leaves the cart');
  currency = 'DZD';
  assert(money(1.31).includes('300'), 'dzd rate');
  const pay = new FakePaymentProvider(0);
  const i = await pay.createPaymentIntent({ total: 1 });
  assert.equal((await pay.confirmPayment(i, { card: DECLINE_CARD })).status, 'declined');
  assert.equal((await pay.confirmPayment(i, DEMO_CARD)).status, 'succeeded');
  console.log('all checks passed:', Object.keys(LANGS).length, 'languages,', SEED.length, 'products');
})().catch((e) => { console.error(e); process.exitCode = 1; });
`, ctx);
