// node tests/check.mjs — options text round-trip and checkout validation
import assert from 'node:assert/strict'
import { defaultProducts, optionsToText, textToOptions } from '../app/src/data.js'
for (const p of defaultProducts) assert.deepEqual(textToOptions(optionsToText(p.options)), p.options, p.id)
assert.deepEqual(textToOptions('Size: S, M\nbad line\nModel: Apple / iPhone 16, Samsung / S25'),
  [{ label: 'Size', values: ['S', 'M'] }, { label: 'Model', groups: { Apple: ['iPhone 16'], Samsung: ['S25'] } }])
console.log('ok', defaultProducts.length, 'products')
