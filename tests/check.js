// Run: node tests/check.js   (no dependencies)
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
const saved = {};
const ctx = vm.createContext({ assert, fs, root, path, localStorage: { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } }, setTimeout, console, Intl });
const src = ['data', 'i18n', 'store', 'payment'].map((f) => fs.readFileSync(path.join(root, `js/${f}.js`), 'utf8')).join('\n');
vm.runInContext(`${src}
(async () => {
  const langs = Object.keys(CONFIG.languages);
  for (const [k, row] of Object.entries(ROWS)) assert(row.length === langs.length && row.every(Boolean), 'missing translation: ' + k);
  for (const p of products) {
    for (const f of ['name', 'description', 'details', 'material', 'care']) for (const l of langs) assert(p[f][l], p.slug + '.' + f + '.' + l);
    for (const c of p.colors) for (const f of c.images?.gallery ?? []) assert(fs.existsSync(path.join(root, f)), 'missing file ' + f);
  }
  // every literal t('key') used in the code exists
  for (const f of fs.readdirSync(path.join(root, 'js'))) {
    const code = fs.readFileSync(path.join(root, 'js', f), 'utf8');
    for (const m of code.matchAll(/\\bt\\('([\\w.]+)'/g)) assert(ROWS[m[1]], f + ': unknown key ' + m[1]);
  }
  assert.equal(loc({ en: 'Hi' }, 'fr'), 'Hi');
  assert(luhn('4242 4242 4242 4242') && luhn(DECLINE_CARD) && !luhn('4242 4242 4242 4241'));
  assert(futureExpiry('12/26', new Date(2026, 11, 31)) && !futureExpiry('11/26', new Date(2026, 11, 1)) && !futureExpiry('13/30'));
  assert.equal(formatCard('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(formatExpiry('1234'), '12/34');
  assert.equal(Store.add('p1', 'charcoal', 'M', 99), 14, 'qty capped at stock');
  assert.equal(Store.add('p1', 'charcoal', 'L', 1), 0, 'stock shared across sizes');
  Store.state.cart = [];
  Store.add('p1', 'charcoal', 'M', 1);
  assert.equal(Store.totals().total, 76);
  assert(Store.setPromo(' demo10 ') && Store.totals().total === 69.2);
  assert(Store.setPromo('FREESHIP') && Store.totals().shipping === 0);
  assert(!Store.setPromo('nope') && !Store.setPromo('toString'));
  const pay = new FakePaymentProvider(0);
  const i = await pay.createPaymentIntent({ total: 76 });
  assert.equal((await pay.confirmPayment(i, { card: DECLINE_CARD })).status, 'declined');
  assert.equal((await pay.confirmPayment(i, DEMO_CARD)).status, 'succeeded');
  console.log('all checks passed');
})().catch((e) => { console.error(e); globalThis.failed = true; throw e; });
`, ctx);
