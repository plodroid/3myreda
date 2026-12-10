import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { go, useStore } from './store.jsx'
import { categories } from './data.js'
import { fly, press, snappy, spring } from './App.jsx'

const catOf = (p) => categories.find((c) => c.id === p.category) || categories[0]
export const lum = (hex = '#000') => {
  const n = parseInt(hex.slice(1), 16)
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}
const inkOn = (hex) => (lum(hex) > 0.6 ? '#1d1d1f' : '#ffffff')
const optionCount = (p) => (p.options || []).reduce((t, o) => t * (o.groups ? Object.values(o.groups).flat().length : o.values.length), p.colours?.length || 1)

// No product photos: the tile is the product's name on its category colour,
// or on the chosen colour when one is picked (product page, basket).
export function Tile({ p, c, small, big }) {
  const cat = catOf(p)
  const col = c != null ? p.colours?.[c] : null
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
  const ref = useRef(null)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 300, damping: 20 })
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <motion.a href={`#/p/${p.id}`} className="card" ref={ref} onPointerMove={move} onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} whileHover={{ y: -6 }} whileTap={{ scale: 0.96 }} transition={spring}>
      <div className="card-art">
        <Tile p={p} />
        {p.salePriceEUR != null && <motion.span className="tag" initial={{ rotate: -12, scale: 0 }} animate={{ rotate: -6, scale: 1 }} transition={{ type: 'spring', bounce: 0.6, delay: 0.2 }}>Sale</motion.span>}
        {p.stock === 0 && <span className="tag tag-dark">Sold out</span>}
      </div>
      <div className="card-info">
        <h3>{p.name}</h3>
        <Price p={p} />
      </div>
      <p className="card-sub">{p.colours.length} colours · {optionCount(p).toLocaleString('en')} options</p>
    </motion.a>
  )
}

const sorts = [['popular', 'Popular'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['az', 'A–Z']]

export function Shop({ cat }) {
  const { products, query, setQuery, recent } = useStore()
  const [sort, setSort] = useState('popular')
  const active = categories.find((c) => c.id === cat)
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let l = products.filter((p) => (!cat || p.category === cat) && (!q || (p.name + ' ' + p.description + ' ' + catOf(p).name).toLowerCase().includes(q)))
    const u = (p) => p.salePriceEUR ?? p.priceEUR
    if (sort === 'low') l = [...l].sort((a, b) => u(a) - u(b))
    if (sort === 'high') l = [...l].sort((a, b) => u(b) - u(a))
    if (sort === 'az') l = [...l].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'popular') l = [...l].sort((a, b) => (b.sold || 0) - (a.sold || 0))
    return l
  }, [products, cat, sort, query])
  const seen = recent.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  const tabs = [{ id: '', name: 'Everything', ink: '#1d1d1f', tint: '#ececf0' }, ...categories]

  return (
    <section className="wrap shop">
      <div className="cat-tabs" role="tablist" aria-label="Categories">
        <LayoutGroup id="cats">
          {tabs.map((c) => {
            const on = (cat || '') === c.id
            const n = c.id ? products.filter((p) => p.category === c.id).length : products.length
            return (
              <motion.button key={c.id || 'all'} role="tab" aria-selected={on} className="cat-tab" style={{ '--ink': c.ink, '--tint': c.tint }}
                onClick={() => go(c.id ? 'c/' + c.id : '')} whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }} transition={spring}>
                {on && <motion.span layoutId="cat-pill" className="cat-pill" transition={{ type: 'spring', bounce: 0.3, duration: 0.55 }} />}
                <span className="cat-tab-name">{c.name}</span>
                <span className="cat-tab-n">{n}</span>
              </motion.button>
            )
          })}
        </LayoutGroup>
      </div>

      <div className="shop-head">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={(cat || 'all') + (query ? 'q' : '')} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={spring}>
            <h1>{query ? `Results for “${query}”` : active ? active.name : 'Shop everything'}</h1>
            <p className="lede">{active ? `${active.blurb} Made on the ${active.machine.toLowerCase()}.` : 'Clothing printed to order, full-wrap printed cases and laser-engraved pieces. Pick a product to choose every colour and option.'}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="toolbar">
        <div className="sorts" role="radiogroup" aria-label="Sort">
          {sorts.map(([id, l]) => (
            <button key={id} role="radio" aria-checked={sort === id} onClick={() => setSort(id)}>
              {sort === id && <motion.span layoutId="sort-pill" className="sort-pill" transition={spring} />}
              <span>{l}</span>
            </button>
          ))}
        </div>
        <motion.span key={list.length + cat + query} className="count muted" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{list.length} products</motion.span>
      </div>

      <motion.div className="grid" layout>
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div key={p.id} layout
              initial={{ opacity: 0, y: 50, scale: 0.85, rotate: i % 2 ? 3 : -3 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: 'spring', bounce: 0.35, duration: 0.65, delay: Math.min(i, 10) * 0.045 } }}
              exit={{ opacity: 0, scale: 0.7, y: -20, transition: { duration: 0.2 } }} transition={spring}>
              <ProductCard p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <motion.div className="empty" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <p>Nothing matches “{query}”.</p>
          <button className="btn btn-ghost" onClick={() => setQuery('')}>Clear search</button>
        </motion.div>
      )}

      {seen.length > 0 && <Recent list={seen} />}
    </section>
  )
}

function Recent({ list, skip }) {
  const l = list.filter((p) => p.id !== skip)
  if (!l.length) return null
  return (
    <section className="section" aria-labelledby="recent">
      <h2 id="recent" className="sec-title">Recently viewed</h2>
      <div className="rail">
        {l.map((p, i) => (
          <motion.div key={p.id} className="rail-item" initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ ...spring, delay: i * 0.05 }}>
            <ProductCard p={p} />
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Choice({ o, value, set, bad }) {
  const all = o.groups ? Object.values(o.groups).flat() : o.values
  if (o.groups || all.length > 8) return (
    <div className="select-wrap">
      <select className="opt-select" value={value || ''} onChange={(e) => set(e.target.value)} aria-invalid={bad || undefined} aria-label={o.label}>
        <option value="" disabled>Choose {o.label.toLowerCase()}</option>
        {o.groups
          ? Object.entries(o.groups).map(([g, vals]) => <optgroup key={g} label={g}>{vals.map((v) => <option key={v}>{v}</option>)}</optgroup>)
          : all.map((v) => <option key={v}>{v}</option>)}
      </select>
    </div>
  )
  return (
    <div className="pills" role="radiogroup" aria-label={o.label}>
      {all.map((v) => (
        <motion.button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => set(v)} whileTap={{ scale: 0.9 }}>
          {value === v && <motion.span layoutId={'opt-' + o.label} className="pill-on" transition={{ type: 'spring', bounce: 0.35, duration: 0.45 }} />}
          <span>{v}</span>
        </motion.button>
      ))}
    </div>
  )
}

export function Product({ id }) {
  const { products, addToCart, settings, price, unit, viewed, recent } = useStore()
  const p = products.find((x) => x.id === id)
  const [c, setC] = useState(0)
  const [picked, setPicked] = useState({})
  const [qty, setQty] = useState(1)
  const [missing, setMissing] = useState(null)
  const btn = useRef(null)
  useEffect(() => { if (p) viewed(p.id) }, [id]) // eslint-disable-line
  if (!p) return <section className="wrap shop"><h1>Not found</h1><p className="lede">This product was removed. <a className="link" href="#/">Back to the shop</a></p></section>

  const cat = catOf(p)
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
          <motion.div className="pdp-art" initial={{ scale: 0.9, rotate: -2 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.35, duration: 0.7 }}>
            <Tile p={p} c={c} big />
            <AnimatePresence mode="popLayout">
              <motion.span key={c} className="pdp-colour-name" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={spring}
                style={{ color: inkOn(p.colours[c]?.hex) }}>{p.colours[c]?.name}</motion.span>
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="pdp-info">
          <a className="crumb" href={`#/c/${p.category}`}>← {cat.name}</a>
          <h1>{p.name}</h1>
          <p className="pdp-price"><Price p={p} /></p>
          <p>{p.description}</p>

          <fieldset>
            <legend>Colour <span className="muted">{p.colours[c]?.name}</span></legend>
            <div className="swatches" role="radiogroup" aria-label="Colour">
              {p.colours.map((col, i) => (
                <motion.button key={i} type="button" role="radio" aria-checked={c === i} aria-label={col.name} title={col.name}
                  className="swatch" style={{ background: col.hex }} onClick={() => setC(i)}
                  initial={{ scale: 0 }} animate={{ scale: 1, transition: { type: 'spring', bounce: 0.5, delay: 0.15 + i * 0.03 } }}
                  whileHover={{ scale: 1.15, y: -2 }} whileTap={{ scale: 0.85 }}>
                  {c === i && <motion.span layoutId="sw" className="swatch-ring" transition={{ type: 'spring', bounce: 0.4, duration: 0.45 }} />}
                </motion.button>
              ))}
            </div>
          </fieldset>

          {opts.map((o) => (
            <motion.fieldset id={'opt-' + o.label} key={o.label + (missing?.label === o.label ? missing.n : '')}
              animate={{ x: missing?.label === o.label ? [0, -10, 10, -6, 6, 0] : 0 }} transition={{ duration: 0.4 }}>
              <legend>{o.label} <AnimatePresence>{missing?.label === o.label && <motion.span className="error-inline" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>Choose one</motion.span>}</AnimatePresence></legend>
              <Choice o={o} value={picked[o.label]} bad={missing?.label === o.label} set={(v) => { setPicked({ ...picked, [o.label]: v }); setMissing(null) }} />
            </motion.fieldset>
          ))}

          <fieldset>
            <legend>Amount</legend>
            <div className="buy">
              <div className="stepper big">
                <motion.button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One less" whileTap={{ scale: 0.8 }}>−</motion.button>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={qty} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 14, opacity: 0 }} transition={snappy} aria-live="polite">{qty}</motion.span>
                </AnimatePresence>
                <motion.button onClick={() => setQty(qty + 1)} aria-label="One more" whileTap={{ scale: 0.8 }}>+</motion.button>
              </div>
              <motion.button ref={btn} className="btn btn-grow" onClick={add} disabled={p.stock === 0} {...press}>
                {p.stock === 0 ? 'Sold out' : <>Add to basket · <AnimatePresence mode="popLayout" initial={false}><motion.span key={qty} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>{price(unit(p) * qty)}</motion.span></AnimatePresence></>}
              </motion.button>
            </div>
          </fieldset>

          <dl className="facts">
            <div><dt>Made on</dt><dd>The {cat.machine.toLowerCase()}</dd></div>
            <div><dt>Making time</dt><dd>{settings.leadTime}</dd></div>
            <div><dt>Shipping</dt><dd>{price(settings.shippingEUR)}, free over {price(settings.freeShippingOverEUR)}</dd></div>
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section wrap" aria-labelledby="rel">
          <h2 id="rel" className="sec-title">More {cat.name.toLowerCase()}</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
      <div className="wrap"><Recent list={seen} skip={p.id} /></div>
    </>
  )
}
