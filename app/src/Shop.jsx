import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { go, useStore } from './store.jsx'
import { addReview, listenReviews } from './cloud.js'
import { ease, fly, Icon, icons, press, smooth, snappy } from './App.jsx'

export const lum = (hex = '#000') => {
  const n = parseInt(hex.slice(1), 16)
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}
const inkOn = (hex) => (lum(hex) > 0.6 ? '#1d1d1f' : '#ffffff')
const optionCount = (p) => (p.options || []).reduce((t, o) => t * (o.groups ? Object.values(o.groups).flat().length : o.values.length), p.colours?.length || 1)
const useCat = (p) => { const { categories } = useStore(); return categories.find((c) => c.id === p.category) || categories[0] }

// The product's photo if the owner added one, otherwise its name on the category colour
// (or on the chosen colour on the product page and in the basket).
export function Tile({ p, c, small, big }) {
  const cat = useCat(p)
  const col = c != null ? p.colours?.[c] : null
  if (p.image) return <div className={`tile tile-img${small ? ' tile-sm' : ''}`}><img src={p.image} alt={p.name} loading="lazy" /></div>
  const bg = col ? col.hex : cat.tint
  const fg = col ? inkOn(col.hex) : cat.ink
  return (
    <motion.div className={`tile${small ? ' tile-sm' : ''}${big ? ' tile-big' : ''}`} animate={{ backgroundColor: bg, color: fg }} initial={false} transition={{ duration: 0.45 }}>
      <span className="tile-name">{small ? p.name.split(' ')[0] : p.name}</span>
      {!small && !col && (
        <span className="tile-dots" aria-hidden="true">
          {p.colours.slice(0, 6).map((x, i) => <i key={i} style={{ background: x.hex }} />)}
          {p.colours.length > 6 && <b>+{p.colours.length - 6}</b>}
        </span>
      )}
    </motion.div>
  )
}

export function Price({ p }) {
  const { price } = useStore()
  return p.salePriceEUR != null
    ? <span className="price"><span className="sale">{price(p.salePriceEUR)}</span> <s className="muted">{price(p.priceEUR)}</s></span>
    : <span className="price">{price(p.priceEUR)}</span>
}

export function ProductCard({ p }) {
  const { t } = useStore()
  const ref = useRef(null)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 250, damping: 22 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 250, damping: 22 })
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <motion.a href={`#/p/${p.id}`} className="card" ref={ref} onPointerMove={move} onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} transition={snappy}>
      <div className="card-art">
        <Tile p={p} />
        {p.salePriceEUR != null && <span className="tag">Sale</span>}
        {p.stock === 0 && <span className="tag tag-dark">Sold out</span>}
      </div>
      <div className="card-info">
        <h3>{p.name}</h3>
        <Price p={p} />
      </div>
      <p className="card-sub">{t('colours', { n: p.colours.length })} · {t('options', { n: optionCount(p).toLocaleString() })}</p>
    </motion.a>
  )
}

function Search() {
  const { query, setQuery, t } = useStore()
  const [open, setOpen] = useState(!!query)
  const input = useRef(null)
  useEffect(() => { if (open) input.current?.focus() }, [open])
  return (
    <motion.div className={`search ${open ? 'open' : ''}`} layout transition={snappy}>
      <motion.button layout="position" className="icon-btn" aria-label={t('search')} onClick={() => setOpen(true)} whileTap={{ scale: 0.9 }}>
        <Icon d={icons.search} size={18} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.input key="q" ref={input} type="search" placeholder={t('search')} value={query} aria-label={t('search')}
            initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'var(--search-w)' }} exit={{ opacity: 0, width: 0 }} transition={snappy}
            onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), setOpen(false))}
            onBlur={() => !query && setOpen(false)} />
        )}
      </AnimatePresence>
      {open && query && (
        <motion.button className="icon-btn small-x" aria-label={t('clear')} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          onClick={() => { setQuery(''); input.current?.focus() }}><Icon d={icons.x} size={15} /></motion.button>
      )}
    </motion.div>
  )
}

const sorts = [['popular', 'popular'], ['low', 'lowHigh'], ['high', 'highLow'], ['az', 'az']]

export function Shop({ cat }) {
  const { products, categories, catName, query, setQuery, recent, t } = useStore()
  const [sort, setSort] = useState('popular')
  const active = categories.find((c) => c.id === cat)
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let l = products.filter((p) => (!cat || p.category === cat) && (!q || (p.name + ' ' + p.description).toLowerCase().includes(q)))
    const u = (p) => p.salePriceEUR ?? p.priceEUR
    if (sort === 'low') l = [...l].sort((a, b) => u(a) - u(b))
    if (sort === 'high') l = [...l].sort((a, b) => u(b) - u(a))
    if (sort === 'az') l = [...l].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'popular') l = [...l].sort((a, b) => (b.sold || 0) - (a.sold || 0))
    return l
  }, [products, cat, sort, query])
  const seen = recent.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  const tabs = [{ id: '', name: t('all') }, ...categories.map((c) => ({ ...c, name: catName(c) }))]

  return (
    <section className="wrap shop">
      <div className="shop-head">
        <h1>{active ? catName(active) : t('shopAll')}</h1>
        <p className="lede">{active ? active.blurb : t('lede')}</p>
      </div>

      <nav className="cats" aria-label="Categories">
        <LayoutGroup id="cats">
          {tabs.map((c) => {
            const on = (cat || '') === c.id
            return (
              <button key={c.id || 'all'} aria-current={on ? 'page' : undefined} className="cat" onClick={() => go(c.id ? 'c/' + c.id : '')}>
                {on && <motion.span layoutId="cat-pill" className="cat-pill" transition={snappy} />}
                {c.tint && <i className="cat-dot" style={{ background: c.ink }} />}
                <span>{c.name}</span>
              </button>
            )
          })}
        </LayoutGroup>
      </nav>

      <div className="toolbar">
        <div className="sorts" role="radiogroup" aria-label="Sort">
          {sorts.map(([id, key]) => (
            <button key={id} role="radio" aria-checked={sort === id} onClick={() => setSort(id)}>
              {sort === id && <motion.span layoutId="sort-pill" className="sort-pill" transition={snappy} />}
              <span>{t(key)}</span>
            </button>
          ))}
        </div>
        <Search />
        <span className="count muted">{t('products', { n: list.length })}</span>
      </div>

      <div className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.div key={p.id} layout="position"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease, delay: Math.min(i, 8) * 0.025 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ layout: { duration: 0.45, ease } }}>
              <ProductCard p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {list.length === 0 && (
        <div className="empty">
          <p>{t('noMatch')}</p>
          <button className="btn btn-ghost" onClick={() => setQuery('')}>{t('clear')}</button>
        </div>
      )}

      {seen.length > 0 && <Recent list={seen} />}
    </section>
  )
}

function Recent({ list, skip }) {
  const { t } = useStore()
  const l = list.filter((p) => p.id !== skip)
  if (!l.length) return null
  return (
    <section className="section" aria-labelledby="recent">
      <h2 id="recent" className="sec-title">{t('recent')}</h2>
      <div className="rail">{l.map((p) => <div key={p.id} className="rail-item"><ProductCard p={p} /></div>)}</div>
    </section>
  )
}

function Choice({ o, value, set, bad }) {
  const all = o.groups ? Object.values(o.groups).flat() : o.values
  if (o.groups || all.length > 8) return (
    <div className="select-wrap">
      <select className="opt-select" value={value || ''} onChange={(e) => set(e.target.value)} aria-invalid={bad || undefined} aria-label={o.label}>
        <option value="" disabled>— {o.label} —</option>
        {o.groups
          ? Object.entries(o.groups).map(([g, vals]) => <optgroup key={g} label={g}>{vals.map((v) => <option key={v}>{v}</option>)}</optgroup>)
          : all.map((v) => <option key={v}>{v}</option>)}
      </select>
    </div>
  )
  return (
    <div className="pills" role="radiogroup" aria-label={o.label}>
      {all.map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => set(v)}>
          {value === v && <motion.span layoutId={'opt-' + o.label} className="pill-on" transition={snappy} />}
          <span>{v}</span>
        </button>
      ))}
    </div>
  )
}

export function Product({ id }) {
  const { products, addToCart, settings, price, unit, viewed, recent, catName, t } = useStore()
  const p = products.find((x) => x.id === id)
  const [c, setC] = useState(0)
  const [picked, setPicked] = useState({})
  const [qty, setQty] = useState(1)
  const [missing, setMissing] = useState(null)
  const btn = useRef(null)
  const cat = useCat(p || { category: '' })
  useEffect(() => { if (p) viewed(p.id) }, [id]) // eslint-disable-line
  if (!p) return <section className="wrap shop"><h1>Not found</h1><p className="lede"><a className="link" href="#/">{t('keepShopping')}</a></p></section>

  const opts = p.options || []
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
  const seen = recent.map((r) => products.find((x) => x.id === r)).filter(Boolean)
  const add = () => {
    const gap = opts.find((o) => !picked[o.label])
    if (gap) { setMissing((m) => ({ label: gap.label, n: (m?.n || 0) + 1 })); document.getElementById('opt-' + gap.label)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    fly(btn.current, p.colours[c]?.hex)
    addToCart({ id: p.id, name: p.name, colour: p.colours[c]?.name, c, options: picked, qty })
  }

  return (
    <>
      <section className="wrap pdp" style={{ '--tint': cat.tint }}>
        <div className="pdp-media">
          <div className="pdp-art">
            <Tile p={p} c={c} big />
            {!p.image && (
              <AnimatePresence mode="popLayout">
                <motion.span key={c} className="pdp-colour-name" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={smooth}
                  style={{ color: inkOn(p.colours[c]?.hex) }}>{p.colours[c]?.name}</motion.span>
              </AnimatePresence>
            )}
          </div>
        </div>

        <div className="pdp-info">
          <a className="crumb" href={`#/c/${p.category}`}>← {catName(cat)}</a>
          <h1>{p.name}</h1>
          <p className="pdp-price"><Price p={p} /></p>
          <p>{p.description}</p>

          <fieldset>
            <legend>{t('colour')} <span className="muted">{p.colours[c]?.name}</span></legend>
            <div className="swatches" role="radiogroup" aria-label={t('colour')}>
              {p.colours.map((col, i) => (
                <motion.button key={i} type="button" role="radio" aria-checked={c === i} aria-label={col.name} title={col.name}
                  className="swatch" style={{ background: col.hex }} onClick={() => setC(i)} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}>
                  {c === i && <motion.span layoutId="sw" className="swatch-ring" transition={snappy} />}
                </motion.button>
              ))}
            </div>
          </fieldset>

          {opts.map((o) => (
            <motion.fieldset id={'opt-' + o.label} key={o.label + (missing?.label === o.label ? missing.n : '')}
              animate={{ x: missing?.label === o.label ? [0, -6, 6, -3, 3, 0] : 0 }} transition={{ duration: 0.35 }}>
              <legend>{o.label} {missing?.label === o.label && <span className="error-inline">{t('choose')}</span>}</legend>
              <Choice o={o} value={picked[o.label]} bad={missing?.label === o.label} set={(v) => { setPicked({ ...picked, [o.label]: v }); setMissing(null) }} />
            </motion.fieldset>
          ))}

          <fieldset>
            <legend>{t('amount')}</legend>
            <div className="buy">
              <div className="stepper big">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="−1">−</button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty(qty + 1)} aria-label="+1">+</button>
              </div>
              <motion.button ref={btn} className="btn btn-grow" onClick={add} disabled={p.stock === 0} {...press}>
                {p.stock === 0 ? 'Sold out' : `${t('add')} · ${price(unit(p) * qty)}`}
              </motion.button>
            </div>
          </fieldset>

          <dl className="facts">
            <div><dt>{t('makingTime')}</dt><dd>{settings.leadTime}</dd></div>
            <div><dt>{t('shipping')}</dt><dd>{price(settings.shippingEUR)} · {t('freeOver', { x: price(settings.freeShippingOverEUR) })}</dd></div>
          </dl>
        </div>
      </section>

      <Reviews p={p} />

      {related.length > 0 && (
        <section className="section wrap" aria-labelledby="rel">
          <h2 id="rel" className="sec-title">{t('more')}</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
      <div className="wrap"><Recent list={seen} skip={p.id} /></div>
    </>
  )
}

const Stars = ({ n, size = 16 }) => (
  <span className="stars" aria-label={`${n} / 5`}>{[1, 2, 3, 4, 5].map((i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill={i <= Math.round(n) ? '#f5a524' : '#dcdce1'} /></svg>
  ))}</span>
)

function Reviews({ p }) {
  const { user, t } = useStore()
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => listenReviews(p.id, setList), [p.id])
  const avg = list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0
  const send = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true); setErr('')
    try {
      await addReview({ productId: p.id, productName: p.name, rating, text: text.trim().slice(0, 900), name: user.displayName || user.email.split('@')[0] })
      setText(''); setOpen(false)
    } catch { setErr('Couldn’t post the review. Try again.') }
    setBusy(false)
  }
  return (
    <section className="section wrap reviews" aria-labelledby="rev">
      <div className="rev-head">
        <h2 id="rev" className="sec-title">{t('reviews')}</h2>
        {list.length > 0 && <span className="rev-avg"><Stars n={avg} size={18} /> {avg.toFixed(1)} · {list.length}</span>}
        <div className="rev-action">
          {user ? <button className="btn btn-ghost" onClick={() => setOpen(!open)}>{t('writeReview')}</button>
            : <a className="btn btn-ghost" href="#/account">{t('signToReview')}</a>}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.form className="rev-form editor" onSubmit={send} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={smooth} style={{ overflow: 'hidden' }}>
            <div className="rate" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i}`} onClick={() => setRating(i)}>
                  <svg width="28" height="28" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill={i <= rating ? '#f5a524' : '#dcdce1'} /></svg>
                </button>
              ))}
            </div>
            <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} maxLength={900} aria-label={t('writeReview')} />
            {err && <p className="error">{err}</p>}
            <div><button className="btn" disabled={busy}>{busy ? <span className="spinner" /> : t('sendMessage')}</button></div>
          </motion.form>
        )}
      </AnimatePresence>
      {list.length === 0 ? <p className="muted">{t('noReviews')}</p> : (
        <ul className="rev-list">
          {list.map((r) => (
            <li key={r.id}>
              <div className="rev-top"><strong>{r.name}</strong><Stars n={r.rating} /><span className="muted small">{new Date(r.date).toLocaleDateString()}</span></div>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
