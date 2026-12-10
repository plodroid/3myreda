import { AnimatePresence, motion, Reorder } from 'motion/react'
import { useState } from 'react'
import { useStore } from './store.jsx'
import { categories, defaultProducts, defaultSettings } from './data.js'
import { Picture } from './Shop.jsx'
import { press, spring } from './App.jsx'

const arts = ['phonecase', 'earpods', 'pendant', 'acrylic']
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'

// ponytail: the PIN only hides the panel from casual visitors; it is not security.
// Real protection comes with a backend login (see the README checklist).
export default function Owner() {
  const { settings } = useStore()
  const [ok, setOk] = useState(() => sessionStorage.getItem('ns.owner') === '1')
  const [pin, setPin] = useState('')
  const [bad, setBad] = useState(0)
  const [tab, setTab] = useState('products')

  if (!ok) return (
    <section className="wrap owner-gate">
      <h1>Owner</h1>
      <p className="lede">Enter the owner PIN to edit products and store settings.</p>
      <motion.form key={bad} animate={{ x: bad ? [0, -10, 10, -6, 6, 0] : 0 }} transition={{ duration: 0.35 }}
        onSubmit={(e) => { e.preventDefault(); if (pin === settings.ownerPin) { sessionStorage.setItem('ns.owner', '1'); setOk(true) } else setBad((n) => n + 1) }}>
        <label htmlFor="pin">PIN</label>
        <div className="row-gap">
          <input id="pin" type="password" inputMode="numeric" autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          <motion.button className="btn" {...press}>Open</motion.button>
        </div>
        {bad > 0 && <p className="error" role="alert">That PIN is wrong.</p>}
      </motion.form>
    </section>
  )

  return (
    <section className="wrap owner">
      <div className="owner-head">
        <h1>Your shop</h1>
        <nav className="tabs" aria-label="Owner sections">
          {[['products', 'Products'], ['settings', 'Store settings']].map(([id, l]) => (
            <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
              {tab === id && <motion.span layoutId="otab" className="tab-pill" transition={spring} />}
              <span>{l}</span>
            </button>
          ))}
        </nav>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={spring}>
          {tab === 'products' ? <Products /> : <Settings />}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

function Products() {
  const { products, setProducts, price } = useStore()
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const list = filter ? products.filter((p) => p.category === filter) : products
  const patch = (id, ch) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...ch } : p)))
  const blank = { id: '', name: '', category: 'clothing', art: 'phonecase', priceEUR: 20, salePriceEUR: null, description: '', colours: [{ name: 'Black', hex: '#1d1d1f', img: '' }], options: [{ label: 'Size', values: ['S', 'M', 'L', 'XL'] }], print: null, personalise: 'Your text', stock: 10, featured: false }

  return (
    <>
      <div className="owner-bar">
        <select aria-label="Show category" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All categories ({products.length})</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <motion.button className="btn" onClick={() => setEditing(blank)} {...press}>New product</motion.button>
      </div>
      <p className="muted small">Drag rows to change the order they appear in the shop.</p>
      <Reorder.Group axis="y" values={list} onReorder={(o) => setProducts(filter ? [...o, ...products.filter((p) => p.category !== filter)] : o)} className="rows">
        {list.map((p) => (
          <Reorder.Item key={p.id} value={p} className="orow" whileDrag={{ scale: 1.02, boxShadow: '0 12px 30px rgba(0,0,0,.12)' }}>
            <div className="orow-art"><Picture p={p} /></div>
            <div className="orow-main">
              <strong>{p.name}</strong>
              <span className="muted small">{categories.find((c) => c.id === p.category)?.name} · {price(p.salePriceEUR ?? p.priceEUR)}{p.salePriceEUR != null && ' (sale)'}</span>
            </div>
            <label className="mini">Stock
              <input type="number" min="0" value={p.stock} onChange={(e) => patch(p.id, { stock: Math.max(0, +e.target.value) })} />
            </label>
            <label className="toggle">
              <input type="checkbox" checked={p.featured} onChange={(e) => patch(p.id, { featured: e.target.checked })} />
              <span>Popular</span>
            </label>
            <button className="link" onClick={() => setEditing(p)}>Edit</button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <AnimatePresence>{editing && <Editor key="ed" initial={editing} onClose={() => setEditing(null)} />}</AnimatePresence>
    </>
  )
}

function Editor({ initial, onClose }) {
  const { products, setProducts } = useStore()
  const [p, setP] = useState({ ...initial })
  const [err, setErr] = useState('')
  const [optText, setOptText] = useState(() => (initial.options || []).map((x) => `${x.label}: ${x.values.join(', ')}`).join('\n'))
  const isNew = !initial.id
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const list = (k) => (e) => setP({ ...p, [k]: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })

  const setCol = (i, ch) => setP((q) => ({ ...q, colours: q.colours.map((x, j) => (j === i ? { ...x, ...ch } : x)) }))
  const upload = (i) => (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const img = new Image()
    img.onload = () => { // shrink so it fits in browser storage
      const s = Math.min(1, 900 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * s; c.height = img.height * s
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      setCol(i, { img: c.toDataURL('image/jpeg', 0.82) })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(f)
  }

  const save = (e) => {
    e.preventDefault()
    const price = parseFloat(p.priceEUR), sale = p.salePriceEUR === '' || p.salePriceEUR == null ? null : parseFloat(p.salePriceEUR)
    if (!p.name.trim()) return setErr('Give the product a name.')
    if (!(price > 0)) return setErr('Price must be more than 0.')
    if (sale != null && !(sale > 0 && sale < price)) return setErr('Sale price must be lower than the normal price.')
    let id = p.id || slug(p.name)
    if (isNew) while (products.some((x) => x.id === id)) id += '-2'
    const options = optText.split('\n').map((l) => l.split(':')).filter((x) => x.length > 1 && x[0].trim())
      .map(([label, ...rest]) => ({ label: label.trim(), values: rest.join(':').split(',').map((v) => v.trim()).filter(Boolean) }))
      .filter((x) => x.values.length)
    const out = { ...p, id, name: p.name.trim(), priceEUR: price, salePriceEUR: sale, stock: Math.max(0, parseInt(p.stock) || 0), options }
    setProducts((ps) => (isNew ? [out, ...ps] : ps.map((x) => (x.id === initial.id ? out : x))))
    onClose()
  }
  const remove = () => { if (confirm(`Delete “${p.name}”? This can’t be undone.`)) { setProducts((ps) => ps.filter((x) => x.id !== initial.id)); onClose() } }

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="sheet sheet-wide" role="dialog" aria-modal="true" aria-label={isNew ? 'New product' : `Edit ${initial.name}`}
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}>
        <form onSubmit={save} className="editor">
          <div className="sheet-head">
            <h2>{isNew ? 'New product' : 'Edit product'}</h2>
            <button type="button" className="link" onClick={onClose}>Cancel</button>
          </div>
          <div className="ed-preview"><Picture p={p} /></div>

          <label>Name<input value={p.name} onChange={set('name')} required /></label>
          <div className="two">
            <label>Category
              <select value={p.category} onChange={set('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </label>
            <label>Drawing if a colour has no photo
              <select value={p.art} onChange={set('art')}>{arts.map((a) => <option key={a}>{a}</option>)}</select>
            </label>
          </div>
          <div className="two">
            <label>Price in EUR<input type="number" step="0.01" min="0" value={p.priceEUR} onChange={set('priceEUR')} /></label>
            <label>Sale price in EUR <span className="muted">(empty = no sale)</span><input type="number" step="0.01" min="0" value={p.salePriceEUR ?? ''} onChange={set('salePriceEUR')} /></label>
          </div>
          <label>Description<textarea rows="3" value={p.description} onChange={set('description')} /></label>

          <fieldset>
            <legend>Colours and photos</legend>
            <div className="col-rows">
              {p.colours.map((c, i) => (
                <div key={i} className="col-row">
                  <div className="col-thumb"><Picture p={p} c={i} /></div>
                  <input type="color" value={c.hex} aria-label={`Colour ${i + 1}`} onChange={(e) => setCol(i, { hex: e.target.value })} />
                  <input value={c.name} aria-label={`Colour ${i + 1} name`} placeholder="Colour name" onChange={(e) => setCol(i, { name: e.target.value })} />
                  <label className="btn btn-ghost btn-sm">{c.img ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" hidden onChange={upload(i)} /></label>
                  {p.colours.length > 1 && <button type="button" className="link small danger" onClick={() => setP({ ...p, colours: p.colours.filter((_, j) => j !== i) })}>Remove</button>}
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setP({ ...p, colours: [...p.colours, { name: 'New colour', hex: '#8e8e93', img: '' }] })}>Add colour</button>
          </fieldset>

          <label>Options, one per line, like “Size: S, M, L”
            <textarea rows="4" value={optText} onChange={(e) => setOptText(e.target.value)} placeholder={'Size: S, M, L, XL\nModel: iPhone 15, iPhone 16'} />
          </label>
          <label>Personalisation question <span className="muted">(empty = not personalisable)</span><input value={p.personalise || ''} onChange={set('personalise')} /></label>
          <div className="two">
            <label>Stock<input type="number" min="0" value={p.stock} onChange={set('stock')} /></label>
            <label className="toggle toggle-block"><input type="checkbox" checked={p.featured} onChange={set('featured')} /><span>Show under “Most ordered”</span></label>
          </div>

          {err && <p className="error" role="alert">{err}</p>}
          <div className="ed-actions">
            <motion.button className="btn" {...press}>{isNew ? 'Add product' : 'Save changes'}</motion.button>
            {!isNew && <button type="button" className="link danger" onClick={remove}>Delete product</button>}
          </div>
        </form>
      </motion.aside>
    </>
  )
}

function Settings() {
  const { settings, setSettings, products, setProducts } = useStore()
  const [s, setS] = useState(settings)
  const [saved, setSaved] = useState(false)
  const set = (k, num) => (e) => setS({ ...s, [k]: num ? parseFloat(e.target.value) || 0 : e.target.value })
  const rate = (c) => (e) => setS({ ...s, rates: { ...s.rates, [c]: parseFloat(e.target.value) || 0 } })
  const save = (e) => { e.preventDefault(); setSettings(s); setSaved(true); setTimeout(() => setSaved(false), 1800) }

  const exportJson = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ settings, products }, null, 2)], { type: 'application/json' }))
    a.download = 'shop-data.json'; a.click()
  }
  const importJson = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    f.text().then((t) => {
      try { const d = JSON.parse(t); if (d.products) setProducts(d.products); if (d.settings) { setSettings(d.settings); setS(d.settings) } }
      catch { alert('That file is not a shop export.') }
    })
  }
  const reset = () => { if (confirm('Put every product and setting back to the starting demo? Your edits will be lost.')) { setProducts(defaultProducts); setSettings(defaultSettings); setS(defaultSettings) } }

  return (
    <div className="settings">
      <form onSubmit={save} className="editor">
        <h2 className="sec-title">Store</h2>
        <div className="two">
          <label>Store name<input value={s.storeName} onChange={set('storeName')} /></label>
          <label>Order email<input type="email" value={s.email} onChange={set('email')} /></label>
        </div>
        <label>Headline<input value={s.tagline} onChange={set('tagline')} maxLength={48} /></label>
        <label>Intro sentence<textarea rows="2" value={s.intro} onChange={set('intro')} /></label>
        <div className="two">
          <label>Made in<input value={s.location} onChange={set('location')} /></label>
          <label>Making time<input value={s.leadTime} onChange={set('leadTime')} /></label>
        </div>
        <h2 className="sec-title">Shipping and currency</h2>
        <div className="two">
          <label>Shipping (EUR)<input type="number" step="0.01" value={s.shippingEUR} onChange={set('shippingEUR', 1)} /></label>
          <label>Free shipping over (EUR)<input type="number" step="1" value={s.freeShippingOverEUR} onChange={set('freeShippingOverEUR', 1)} /></label>
        </div>
        <div className="two">
          <label>1 EUR in USD<input type="number" step="0.001" value={s.rates.USD} onChange={rate('USD')} /></label>
          <label>1 EUR in GBP<input type="number" step="0.001" value={s.rates.GBP} onChange={rate('GBP')} /></label>
        </div>
        <label>Owner PIN<input value={s.ownerPin} onChange={set('ownerPin')} /></label>
        <div className="ed-actions">
          <motion.button className="btn" {...press}>{saved ? 'Saved' : 'Save settings'}</motion.button>
        </div>
      </form>

      <div className="data-box">
        <h2 className="sec-title">Backup</h2>
        <p>Edits are saved in this browser. Download a backup before clearing your browser, or to move your shop to another computer.</p>
        <div className="row-gap wrap-row">
          <button className="btn btn-ghost" onClick={exportJson}>Download backup</button>
          <label className="btn btn-ghost">Load backup<input type="file" accept="application/json" hidden onChange={importJson} /></label>
          <button className="link danger" onClick={reset}>Reset to demo</button>
        </div>
      </div>
    </div>
  )
}
