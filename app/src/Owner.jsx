import { AnimatePresence, motion, Reorder } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useStore } from './store.jsx'
import { categories as defaultCategories, defaultProducts, defaultSettings, isOwner, NTFY_TOPIC, optionsToText, textToOptions } from './data.js'
import { listenInbox, markDone, notify, removeItem, saveImage, saveShop } from './cloud.js'
import { logOut } from './firebase.js'
import { Tile } from './Shop.jsx'
import { SignIn } from './Account.jsx'
import { ease, Icon, icons, press, smooth, snappy } from './App.jsx'

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'
const inApp = () => !!window.Capacitor?.isNativePlatform?.()

// The owner's tools. Same screen on the website (#/owner) and in the Android owner app.
// Who counts as owner: OWNER_EMAILS in data.js (empty = any signed-in account, for now).
export default function Owner({ standalone }) {
  const { user, settings } = useStore()
  if (user === undefined) return <section className="wrap owner"><span className="spinner dark" /></section>
  if (!user) return (
    <section className={`wrap owner-gate${standalone ? ' app-gate' : ''}`}>
      <h1>{standalone ? settings.storeName : 'Owner'}</h1>
      <p className="lede">Sign in to change products, prices and categories, and to see orders and messages.</p>
      <SignIn noGoogle={inApp()} />
    </section>
  )
  if (!isOwner(user)) return (
    <section className="wrap owner-gate">
      <h1>Owner only</h1>
      <p className="lede">This page is for the shop owner. You’re signed in as {user.email}.</p>
      <button className="btn btn-ghost" onClick={logOut}>Sign out</button>
    </section>
  )
  return <Panel standalone={standalone} />
}

const tabs = [['products', 'Products'], ['shop', 'Categories & shop'], ['inbox', 'Inbox'], ['alerts', 'Notifications']]

function Panel({ standalone }) {
  const { user, shop, settings } = useStore()
  const [tab, setTab] = useState('products')
  const [inbox, setInbox] = useState({ orders: [], messages: [], reviews: [] })
  const [banner, setBanner] = useState(null)
  const seen = useRef(null)
  useEffect(() => listenInbox((box) => {
    const ids = [...box.orders, ...box.messages, ...box.reviews].map((x) => x.id)
    if (seen.current) {
      const o = box.orders.find((x) => !seen.current.has(x.id))
      const m = box.messages.find((x) => !seen.current.has(x.id))
      const r = box.reviews.find((x) => !seen.current.has(x.id))
      const b = o ? { icon: 'bag', title: `New order ${o.id}`, text: `${o.items.reduce((n, x) => n + x.qty, 0)} items · €${o.total}` }
        : m ? { icon: 'chat', title: `Message from ${m.name || m.email}`, text: m.text.slice(0, 80) }
        : r ? { icon: 'star', title: `New ${r.rating}-star review`, text: r.productName } : null
      if (b) { setBanner({ ...b, n: Date.now() }); setTimeout(() => setBanner((x) => (x && Date.now() - x.n > 4500 ? null : x)), 5000) }
    }
    seen.current = new Set(ids)
    setInbox(box)
  }), [])
  const open = inbox.orders.filter((x) => !x.done).length + inbox.messages.filter((x) => !x.done).length

  return (
    <section className={`wrap owner${standalone ? ' owner-app' : ''}`}>
      <div className="owner-head">
        <div>
          <h1>{standalone ? settings.storeName : 'Your shop'}</h1>
          <p className="muted">{user.email} · <button className="link" onClick={logOut}>Sign out</button>{!shop && ' · showing the starting catalogue until you save'}</p>
        </div>
        <nav className="tabs owner-tabs" aria-label="Owner sections">
          {tabs.map(([id, l]) => (
            <button key={id} aria-selected={tab === id} onClick={() => setTab(id)}>
              {tab === id && <motion.span layoutId="otab" className="tab-pill" transition={snappy} />}
              <span>{l}{id === 'inbox' && open > 0 && <b className="badge">{open}</b>}</span>
            </button>
          ))}
        </nav>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
          {tab === 'products' && <Products />}
          {tab === 'shop' && <ShopSettings />}
          {tab === 'inbox' && <Inbox box={inbox} />}
          {tab === 'alerts' && <Alerts />}
        </motion.div>
      </AnimatePresence>

      <div className="banner-wrap" aria-live="polite">
        <AnimatePresence>
          {banner && (
            <motion.button key={banner.n} className="banner" onClick={() => { setTab('inbox'); setBanner(null) }}
              initial={{ y: -80, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}>
              <span className="banner-icon"><Icon d={icons[banner.icon]} size={20} /></span>
              <span><strong>{banner.title}</strong><span className="muted small">{banner.text}</span></span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

// Everything is saved together in config/shop; pictures go to products/{id}.
function useSave() {
  const { shop, products, categories, settings } = useStore()
  const [state, setState] = useState('')
  const base = { settings: shop?.settings || defaultSettings, categories: shop?.categories || categories, products: (shop?.products || products).map(({ image, ...p }) => p) }
  const save = async (patch, image) => {
    setState('saving')
    try {
      if (image) await saveImage(image.id, image.data)
      await saveShop({ ...base, ...patch })
      setState('saved'); setTimeout(() => setState(''), 1800)
      return true
    } catch (e) { setState('error'); console.error(e); return false }
  }
  return { base, save, state }
}
const SaveNote = ({ state }) => (
  <AnimatePresence>{state && <motion.span className={state === 'error' ? 'error' : 'ok'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    {{ saving: 'Saving…', saved: 'Saved. The website is updated.', error: 'Couldn’t save. Check your connection.' }[state]}
  </motion.span>}</AnimatePresence>
)

function Products() {
  const { products, categories, price } = useStore()
  const { base, save, state } = useSave()
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const [order, setOrder] = useState(null)
  const list = (order || products).filter((p) => !filter || p.category === filter)
  const blank = { id: '', name: '', category: categories[0].id, priceEUR: 20, salePriceEUR: null, sold: 0, description: '', colours: [{ name: 'Black', hex: '#1d1d1f' }], options: [{ label: 'Size', values: ['S', 'M', 'L', 'XL'] }], stock: 10, featured: false, image: '' }
  const saveOrder = async () => { if (order && await save({ products: order.map(({ image, ...p }) => p) })) setOrder(null) }

  return (
    <>
      <div className="owner-bar">
        <select aria-label="Show category" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All categories ({products.length})</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="row-gap">
          <SaveNote state={state} />
          {order && <button className="btn btn-ghost" onClick={saveOrder}>Save new order</button>}
          <motion.button className="btn" onClick={() => setEditing(blank)} {...press}>New product</motion.button>
        </div>
      </div>
      <p className="muted small">Tap a product to edit it. Drag to change the order in the shop.</p>
      <Reorder.Group axis="y" values={list} onReorder={(o) => setOrder(filter ? [...o, ...(order || products).filter((p) => p.category !== filter)] : o)} className="rows">
        {list.map((p) => (
          <Reorder.Item key={p.id} value={p} className="orow" whileDrag={{ scale: 1.02, boxShadow: '0 12px 30px rgba(0,0,0,.12)' }}>
            <div className="orow-art"><Tile p={p} small /></div>
            <button className="orow-main" onClick={() => setEditing(p)}>
              <strong>{p.name}</strong>
              <span className="muted small">{categories.find((c) => c.id === p.category)?.name} · {price(p.salePriceEUR ?? p.priceEUR)}{p.salePriceEUR != null && ' (sale)'} · stock {p.stock}</span>
            </button>
            <button className="link" onClick={() => setEditing(p)}>Edit</button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <AnimatePresence>{editing && <Editor key="ed" initial={editing} base={base} save={save} onClose={() => setEditing(null)} />}</AnimatePresence>
    </>
  )
}

function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, 900 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      let q = 0.82, out = c.toDataURL('image/jpeg', q)
      while (out.length > 700000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q) } // Firestore docs max out at 1 MB
      URL.revokeObjectURL(img.src); res(out)
    }
    img.onerror = rej
    img.src = URL.createObjectURL(file)
  })
}

function Editor({ initial, base, save, onClose }) {
  const { categories } = useStore()
  const [p, setP] = useState({ ...initial })
  const [optText, setOptText] = useState(() => optionsToText(initial.options))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sure, setSure] = useState(false)
  const isNew = !initial.id
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const setCol = (i, ch) => setP((q) => ({ ...q, colours: q.colours.map((x, j) => (j === i ? { ...x, ...ch } : x)) }))
  const pick = async (e) => { const f = e.target.files?.[0]; if (f) setP({ ...p, image: await shrink(f) }) }

  const submit = async (e) => {
    e.preventDefault()
    const priceEUR = parseFloat(p.priceEUR), sale = p.salePriceEUR === '' || p.salePriceEUR == null ? null : parseFloat(p.salePriceEUR)
    if (!p.name.trim()) return setErr('Give the product a name.')
    if (!(priceEUR > 0)) return setErr('Price must be more than 0.')
    if (sale != null && !(sale > 0 && sale < priceEUR)) return setErr('Sale price must be lower than the normal price.')
    if (!p.colours.length) return setErr('Add at least one colour.')
    let id = p.id || slug(p.name)
    if (isNew) while (base.products.some((x) => x.id === id)) id += '-2'
    const { image, ...rest } = p
    const out = { ...rest, id, name: p.name.trim(), priceEUR, salePriceEUR: sale, stock: Math.max(0, parseInt(p.stock) || 0), options: textToOptions(optText) }
    const products = isNew ? [out, ...base.products] : base.products.map((x) => (x.id === initial.id ? out : x))
    setBusy(true)
    const imageChanged = (image || '') !== (initial.image || '')
    if (await save({ products }, imageChanged ? { id, data: image } : null)) onClose()
    setBusy(false)
  }
  const remove = async () => {
    if (!sure) return setSure(true)
    setBusy(true)
    if (initial.image) await saveImage(initial.id, '')
    if (await save({ products: base.products.filter((x) => x.id !== initial.id) })) onClose()
    setBusy(false)
  }

  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="sheet sheet-wide" data-lenis-prevent role="dialog" aria-modal="true" aria-label={isNew ? 'New product' : `Edit ${initial.name}`}
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}>
        <form onSubmit={submit} className="editor">
          <div className="sheet-head">
            <h2>{isNew ? 'New product' : 'Edit product'}</h2>
            <button type="button" className="link" onClick={onClose}>Cancel</button>
          </div>
          <div className="photo-edit">
            <div className="ed-preview"><Tile p={p} /></div>
            <div className="row-gap">
              <label className="btn btn-ghost btn-sm">{p.image ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" hidden onChange={pick} /></label>
              {p.image && <button type="button" className="link small" onClick={() => setP({ ...p, image: '' })}>Remove photo</button>}
            </div>
          </div>

          <label>Name<input value={p.name} onChange={set('name')} required /></label>
          <label>Category
            <select value={p.category} onChange={set('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
          <div className="two">
            <label>Price (€)<input type="number" step="0.01" min="0" inputMode="decimal" value={p.priceEUR} onChange={set('priceEUR')} /></label>
            <label>Sale price (€) <span className="muted">empty = no sale</span><input type="number" step="0.01" min="0" inputMode="decimal" value={p.salePriceEUR ?? ''} onChange={set('salePriceEUR')} /></label>
          </div>
          <label>Description<textarea rows="3" value={p.description} onChange={set('description')} /></label>

          <fieldset>
            <legend>Colours</legend>
            <div className="col-rows">
              {p.colours.map((c, i) => (
                <div key={i} className="col-row">
                  <input type="color" value={c.hex} aria-label={`Colour ${i + 1}`} onChange={(e) => setCol(i, { hex: e.target.value })} />
                  <input value={c.name} aria-label={`Colour ${i + 1} name`} placeholder="Colour name" onChange={(e) => setCol(i, { name: e.target.value })} />
                  {p.colours.length > 1 && <button type="button" className="link small danger" onClick={() => setP({ ...p, colours: p.colours.filter((_, j) => j !== i) })}>Remove</button>}
                </div>
              ))}
            </div>
            <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setP({ ...p, colours: [...p.colours, { name: 'New colour', hex: '#8e8e93' }] })}>Add colour</button></div>
          </fieldset>

          <label>Options, one per line
            <textarea rows="5" value={optText} onChange={(e) => setOptText(e.target.value)} placeholder={'Size: S, M, L, XL\nModel: Apple / iPhone 16, Samsung / Galaxy S25'} />
            <span className="muted small">Like “Size: S, M, L”. For brand lists: “Model: Apple / iPhone 16, Samsung / Galaxy S25”.</span>
          </label>
          <div className="two">
            <label>Stock<input type="number" min="0" inputMode="numeric" value={p.stock} onChange={set('stock')} /></label>
            <label>Times sold <span className="muted">sorts “Popular”</span><input type="number" min="0" inputMode="numeric" value={p.sold || 0} onChange={(e) => setP({ ...p, sold: Math.max(0, parseInt(e.target.value) || 0) })} /></label>
          </div>

          {err && <p className="error" role="alert">{err}</p>}
          <div className="ed-actions">
            <motion.button className="btn" disabled={busy} {...press}>{busy ? <span className="spinner" /> : isNew ? 'Add product' : 'Save changes'}</motion.button>
            {!isNew && <button type="button" className="link danger" onClick={remove} disabled={busy}>{sure ? 'Tap again to delete for good' : 'Delete product'}</button>}
          </div>
        </form>
      </motion.aside>
    </>
  )
}

function ShopSettings() {
  const { categories, settings } = useStore()
  const { save, state } = useSave()
  const [cats, setCats] = useState(categories)
  const [s, setS] = useState(settings)
  const setCat = (i, k) => (e) => setCats(cats.map((c, j) => (j === i ? { ...c, [k]: e.target.value } : c)))
  const set = (k, num) => (e) => setS({ ...s, [k]: num ? parseFloat(e.target.value) || 0 : e.target.value })
  const rate = (c) => (e) => setS({ ...s, rates: { ...s.rates, [c]: parseFloat(e.target.value) || 0 } })
  const submit = (e) => { e.preventDefault(); save({ categories: cats, settings: s }) }

  return (
    <form onSubmit={submit} className="settings editor">
      <div className="editor">
        <h2 className="sec-title">Categories</h2>
        {cats.map((c, i) => (
          <div key={c.id} className="cat-edit" style={{ '--tint': c.tint }}>
            <div className="two">
              <label>Name<input value={c.name} onChange={setCat(i, 'name')} /></label>
              <label>Machine<input value={c.machine} onChange={setCat(i, 'machine')} /></label>
            </div>
            <label>Short description<textarea rows="2" value={c.blurb} onChange={setCat(i, 'blurb')} /></label>
            <div className="row-gap">
              <label className="colour-field">Tile colour<input type="color" value={c.tint} onChange={setCat(i, 'tint')} /></label>
              <label className="colour-field">Text colour<input type="color" value={c.ink} onChange={setCat(i, 'ink')} /></label>
            </div>
          </div>
        ))}
      </div>
      <div className="editor">
        <h2 className="sec-title">Shop</h2>
        <label>Shop name<input value={s.storeName} onChange={set('storeName')} /></label>
        <label>Contact email<input type="email" value={s.email} onChange={set('email')} /></label>
        <div className="two">
          <label>Made in<input value={s.location} onChange={set('location')} /></label>
          <label>Making time<input value={s.leadTime} onChange={set('leadTime')} /></label>
        </div>
        <div className="two">
          <label>Shipping (€)<input type="number" step="0.01" value={s.shippingEUR} onChange={set('shippingEUR', 1)} /></label>
          <label>Free shipping over (€)<input type="number" step="1" value={s.freeShippingOverEUR} onChange={set('freeShippingOverEUR', 1)} /></label>
        </div>
        <div className="two">
          <label>1 € in US dollars<input type="number" step="0.001" value={s.rates.USD} onChange={rate('USD')} /></label>
          <label>1 € in pounds<input type="number" step="0.001" value={s.rates.GBP} onChange={rate('GBP')} /></label>
        </div>
        <div className="ed-actions">
          <motion.button className="btn" disabled={state === 'saving'} {...press}>Save</motion.button>
          <SaveNote state={state} />
        </div>
        <button type="button" className="link small left" onClick={() => { setCats(defaultCategories); setS(defaultSettings) }}>Put back the starting categories and settings</button>
        <button type="button" className="link small left" onClick={() => save({ products: defaultProducts })}>Put back the starting products</button>
      </div>
    </form>
  )
}

const kinds = [['orders', 'Orders'], ['messages', 'Messages'], ['reviews', 'Reviews']]
function Inbox({ box }) {
  const [kind, setKind] = useState('orders')
  const [openId, setOpenId] = useState(null)
  const [sure, setSure] = useState(null)
  const rows = box[kind]
  const when = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
  return (
    <>
      <nav className="tabs" aria-label="Inbox">
        {kinds.map(([id, l]) => (
          <button key={id} aria-selected={kind === id} onClick={() => setKind(id)}>
            {kind === id && <motion.span layoutId="ibox" className="tab-pill" transition={snappy} />}
            <span>{l} · {box[id].length}</span>
          </button>
        ))}
      </nav>
      {rows.length === 0 ? <p className="lede inbox-empty">Nothing here yet. New ones appear instantly.</p> : (
        <ul className="inbox">
          <AnimatePresence initial={false}>
            {rows.map((x) => (
              <motion.li key={x.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={smooth} className={x.done ? 'is-done' : ''}>
                <button className="inbox-row" onClick={() => setOpenId(openId === x.id ? null : x.id)} aria-expanded={openId === x.id}>
                  <span className="inbox-dot" />
                  <span className="inbox-main">
                    <strong>{kind === 'orders' ? `${x.id} · ${x.name}` : kind === 'messages' ? (x.name || x.email) : `${'★'.repeat(x.rating)} ${x.productName}`}</strong>
                    <span className="muted small">{kind === 'orders' ? `${x.items.reduce((n, i) => n + i.qty, 0)} items · €${x.total} · ${x.country}` : (x.text || '').slice(0, 90)}</span>
                  </span>
                  <span className="muted small">{when(x.date)}</span>
                </button>
                <AnimatePresence initial={false}>
                  {openId === x.id && (
                    <motion.div className="inbox-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={smooth}>
                      {kind === 'orders' && <>
                        <ul className="items">{x.items.map((i, n) => <li key={n}><strong>{i.qty} × {i.name}</strong> — {[i.colour, ...Object.entries(i.options || {}).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join(', ')}</li>)}</ul>
                        <p>{x.name} · <a className="link" href={`mailto:${x.email}`}>{x.email}</a>{x.phone && ` · ${x.phone}`}</p>
                        <p>{x.address}, {x.postcode} {x.city}, {x.country}</p>
                        {x.notes && <p className="note">“{x.notes}”</p>}
                        <p className="muted small">Total €{x.total} (customer saw {x.currency})</p>
                      </>}
                      {kind === 'messages' && <><p>{x.text}</p><p><a className="link" href={`mailto:${x.email}?subject=Re: your message`}>Reply to {x.email}</a></p></>}
                      {kind === 'reviews' && <><p>{x.text}</p><p className="muted small">by {x.name}</p></>}
                      <div className="row-gap">
                        {kind !== 'reviews' && <button className="btn btn-ghost btn-sm" onClick={() => markDone(kind, x.id, !x.done)}>{x.done ? 'Mark as new' : kind === 'orders' ? 'Mark as sent' : 'Mark as answered'}</button>}
                        <button className="link small danger" onClick={() => (sure === x.id ? (removeItem(kind, x.id), setSure(null)) : setSure(x.id))}>{sure === x.id ? 'Tap again to delete' : 'Delete'}</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  )
}

function Alerts() {
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)
  const web = `https://ntfy.sh/${NTFY_TOPIC}`
  return (
    <div className="alerts">
      <h2 className="sec-title">Push notifications</h2>
      <p className="lede">Get a notification on your phone for every new order, message and review. It uses ntfy: free, no account, nothing to pay.</p>
      <ol className="how">
        <li><strong>Install ntfy</strong> from the <a className="link" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noreferrer">Play Store</a> or <a className="link" href="https://f-droid.org/packages/io.heckel.ntfy/" target="_blank" rel="noreferrer">F-Droid</a>.</li>
        <li><strong>Subscribe to your shop.</strong> Tap the button below on your phone, or in ntfy tap + and type the topic name.
          <div className="row-gap topic">
            <a className="btn" href={`ntfy://ntfy.sh/${NTFY_TOPIC}`}>Subscribe in ntfy</a>
            <code className="topic-name">{NTFY_TOPIC}</code>
            <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(NTFY_TOPIC).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
        </li>
        <li><strong>Test it.</strong>
          <div className="row-gap topic">
            <button className="btn btn-ghost" onClick={() => notify({ title: 'Test notification', message: 'Notifications for your shop are working.', tags: 'white_check_mark', priority: 4 }).then(() => setSent(true))}>Send a test notification</button>
            {sent && <span className="ok">Sent. It should arrive in a few seconds.</span>}
          </div>
        </li>
      </ol>
      <p className="muted small">Keep the topic name private: anyone who knows it can see the notifications. They only say what happened (like “New order N3K9 · 2 items · €48”); names and addresses stay in your inbox here. Web version: <a className="link" href={web} target="_blank" rel="noreferrer">{web}</a></p>
    </div>
  )
}
