// Run: node tests/check.js   (no dependencies)
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ assert, fs, root, path, localStorage: { getItem: () => null, setItem() {} }, setTimeout, console, Intl });
const src = ['data', 'i18n', 'store', 'payment'].map((f) => fs.readFileSync(path.join(root, `js/${f}.js`), 'utf8')).join('\n');
vm.runInContext(`${src}
(async () => {
  for (const [code, l] of Object.entries(LANGS)) {
    assert.equal(l.count, KEYS.length, code + ' ui lines');
    assert.equal(l.names.length, products.length, code + ' product names');
    assert(l.cats.length === CATS.length && l.blurbs.length === CATS.length, code + ' categories');
    for (const k of KEYS) assert.deepEqual((l.ui[k].match(/\\{\\w\\}/g) || []), (LANGS.en.ui[k].match(/\\{\\w\\}/g) || []), code + ' placeholder ' + k);
  }
  for (const p of products) for (const f of p.gallery) assert(fs.existsSync(path.join(root, f)), 'missing file ' + f);
  for (const f of fs.readdirSync(path.join(root, 'js'))) {
    for (const m of fs.readFileSync(path.join(root, 'js', f), 'utf8').matchAll(/\\bt\\('(\\w+)'/g)) assert(KEYS.includes(m[1]), f + ': unknown key ' + m[1]);
  }
  assert(luhn('4242 4242 4242 4242') && !luhn('4242 4242 4242 4241'));
  assert(futureExpiry('12/26', new Date(2026, 11, 31)) && !futureExpiry('11/26', new Date(2026, 11, 1)));
  assert.equal(Store.add('smartwatch', null, 99), 20, 'qty capped at stock');
  Store.state.cart = [];
  Store.add('mug', null, 2);
  assert.equal(Store.totals().total, 14.8);
  assert(Store.setPromo('bf30') && Store.totals().total === 11.86);
  assert(!Store.setPromo('toString'));
  currency = 'DZD';
  assert(money(1.31).includes('300'), 'dzd rate');
  const pay = new FakePaymentProvider(0);
  const i = await pay.createPaymentIntent({ total: 1 });
  assert.equal((await pay.confirmPayment(i, { card: DECLINE_CARD })).status, 'declined');
  assert.equal((await pay.confirmPayment(i, DEMO_CARD)).status, 'succeeded');
  console.log('all checks passed:', Object.keys(LANGS).length, 'languages,', products.length, 'products');
})().catch((e) => { console.error(e); process_failed = true; throw e; });
`, ctx);
