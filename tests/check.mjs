// node tests/check.mjs — translations complete, options text round-trip
import assert from 'node:assert/strict'
import { defaultProducts, optionsToText, textToOptions } from '../app/src/data.js'
import { KEYS, LANGS } from '../app/src/i18n.js'
for (const p of defaultProducts) assert.deepEqual(textToOptions(optionsToText(p.options)), p.options, p.id)
assert.deepEqual(textToOptions('Size: S, M\nbad line\nModel: Apple / iPhone 16, Samsung / S25'),
  [{ label: 'Size', values: ['S', 'M'] }, { label: 'Model', groups: { Apple: ['iPhone 16'], Samsung: ['S25'] } }])
for (const [code, v] of Object.entries(LANGS)) assert.equal(v[3].split('|').length, KEYS.length, `language ${code} is missing strings`)
console.log('ok', defaultProducts.length, 'products,', Object.keys(LANGS).length, 'languages')
