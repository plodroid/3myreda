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

// The product's photo if the owner added one, otherwise its name on a surface that looks like
// what it's made on: woven fabric (clothing), a glossy printed shell (printed), brushed metal (engraved).
export function Tile({ p, c, small, big }) {
  const cat = useCat(p)
  const col = c != null ? p.colours?.[c] : null
  if (p.image) return <div className={`tile tile-img${small ? ' tile-sm' : ''}`}><img src={p.image} alt={p.name} loading="lazy" /></div>
  const bg = col ? col.hex : cat.tint
  const fg = col ? inkOn(col.hex) : cat.ink
  return (
    <motion.div className={`tile mat-${p.category}${small ? ' tile-sm' : ''}${big ? ' tile-big' : ''}${col && lum(col.hex) < 0.6 ? ' on-dark' : ''}`}
      animate={{ backgroundColor: bg, color: fg }} initial={false} transition={{ duration: 0.6, ease }}>
      <span className="tile-sheen" aria-hidden="true" />
      <span className="tile-name">{small ? p.name.split(' ')[0] : p.name}</span>
      {!small && !col && (
        <span className="tile-dots" aria-hidden="true">
          {p.colours.slice(0, 6).map((x, i) => <i key={i} style={{ background: x.hex, '--i': i }} />)}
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

// Light that follows the pointer across a surface. Writes CSS variables, so React never re-renders.
export const spotlight = {
  onPointerMove: (e) => {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget, r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  },
}

export function ProductCard({ p, feature }) {
  const { t } = useStore()
  const ref = useRef(null)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 26 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 200, damping: 26 })
  const move = (e) => {
    spotlight.onPointerMove(e)
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <motion.a href={`#/p/${p.id}`} className={`card${feature ? ' card-feature' : ''}`} ref={ref} onPointerMove={move} onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}>
      <div className="card-art">
        <Tile p={p} />
        {p.salePriceEUR != null && <span className="tag">Sale</span>}
        {p.stock === 0 && <span className="tag tag-dark">Sold out</span>}
        <span className="card-go" aria-hidden="true"><Icon d={icons.arrow} size={18} /></span>
      </div>
      <div className="card-info">
        <h3>{p.name}</h3>
        <Price p={p} />
      </div>
      <p className="card-sub">{t('colours', { n: p.colours.length })} · {t('options', { n: optionCount(p).toLocaleString() })}</p>
    </motion.a>
  )
}

// A slow-turning deck of the most popular pieces at the top of the shop.
function Showcase({ items }) {
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (hold || items.length < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % items.length), 3800)
    return () => clearInterval(id)
  }, [hold, items.length])
  if (!items.length) return null
  return (
    <div className="showcase" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} aria-label="Popular right now">
      {items.map((p, k) => {
        const d = (k - i + items.length) % items.length // 0 = front
        return (
          <motion.a key={p.id} href={`#/p/${p.id}`} className="show-card" tabIndex={d === 0 ? 0 : -1} aria-hidden={d !== 0}
            {...spotlight}
            animate={{ x: d * 34, y: d * -18, scale: 1 - d * 0.07, rotate: d * 3, opacity: d > 2 ? 0 : 1 - d * 0.18, zIndex: 10 - d, filter: `blur(${d * 0.6}px)` }}
            transition={{ duration: 0.9, ease }}>
            <Tile p={p} />
            <span className="show-meta"><strong>{p.name}</strong><Price p={p} /></span>
          </motion.a>
        )
      })}
      <div className="show-dots" role="tablist" aria-label="Choose product">
        {items.map((p, k) => <button key={p.id} role="tab" aria-selected={k === i} aria-label={p.name} onClick={() => setI(k)} />)}
      </div>
    </div>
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

// Temporary demo: soft organic cards instead of squares. Remembered per viewer.
function useFluid() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('fluid') === '1' } catch { return false } })
  const set = (v) => { setOn(v); try { localStorage.setItem('fluid', v ? '1' : '0') } catch { /* private mode */ } }
  return [on, set]
}

function FluidSwitch({ on, set }) {
  return (
    <button className="fluid-switch" role="switch" aria-checked={on} onClick={() => set(!on)}>
      <span className="fluid-track"><motion.span className="fluid-knob" layout transition={snappy} /></span>
      <span className="fluid-label">Fluid</span>
    </button>
  )
}

const sorts = [['popular', 'popular'], ['low', 'lowHigh'], ['high', 'highLow'], ['az', 'az']]

export function Shop({ cat }) {
  const { products, categories, catName, query, setQuery, recent, t, lang } = useStore()
  const [sort, setSort] = useState('popular')
  const [fluid, setFluid] = useFluid()
  const active = categories.find((c) => c.id === cat)
  const title = active ? catName(active) : t('shopAll')
  const featured = useMemo(() => products.filter((p) => (!cat || p.category === cat)).sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 4), [products, cat])
  const bento = !query && sort === 'popular' && !fluid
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
        <div className="shop-head-text">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h1 key={(cat || 'all') + lang} aria-label={title}>
              {title.split(' ').map((w, k) => (
                <span className="word" key={k}><motion.span initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '-105%', transition: { duration: 0.2 } }}
                  transition={{ duration: 0.7, ease, delay: k * 0.06 }}>{w}</motion.span>{' '}</span>
              ))}
            </motion.h1>
          </AnimatePresence>
          <motion.p key={cat || 'all'} className="lede" initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease, delay: 0.15 }}>
            {active ? active.blurb : t('lede')}
          </motion.p>
        </div>
        <Showcase items={featured} />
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
        <FluidSwitch on={fluid} set={setFluid} />
        <span className="count muted">{t('products', { n: list.length })}</span>
      </div>

      <div className={`grid${fluid ? ' fluid' : ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.div key={p.id} layout="position" className={bento && i === 0 ? 'cell-feature' : undefined}
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease, delay: Math.min(i, 8) * 0.04 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ layout: { duration: 0.45, ease } }}>
              <ProductCard p={p} feature={bento && i === 0} />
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
  const [barOn, setBarOn] = useState(false)
  const btn = useRef(null)
  const cat = useCat(p || { category: '' })
  useEffect(() => { if (p) viewed(p.id) }, [id]) // eslint-disable-line
  // the floating buy bar (phones) only shows once the real button has scrolled out of view
  useEffect(() => {
    const el = btn.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting && e.boundingClientRect.top > 0), { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [id, !!p])
  if (!p) return <section className="wrap shop"><h1>Not found</h1><p className="lede"><a className="link" href="#/">{t('keepShopping')}</a></p></section>

  const opts = p.options || []
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
  const seen = recent.map((r) => products.find((x) => x.id === r)).filter(Boolean)
  // the floating buy bar (phones) only shows once the real button has scrolled out of view
  useEffect(() => {
    const el = btn.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting && e.boundingClientRect.top > 0), { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [id])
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
          <div className="pdp-art" {...spotlight}>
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

          <div className={`buy-bar${barOn ? ' on' : ''}`} aria-hidden="true">
            <span><strong>{p.name}</strong><Price p={p} /></span>
            <button className="btn" tabIndex={-1} onClick={add} disabled={p.stock === 0}>{p.stock === 0 ? 'Sold out' : t('add')}</button>
          </div>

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
