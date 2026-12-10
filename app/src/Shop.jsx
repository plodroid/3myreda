import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useStore } from './store.jsx'
import { categories } from './data.js'
import Art, { ink } from './Art.jsx'
import { press, spring } from './App.jsx'

// One picture for a product in a given colour. Photo if that colour has one, drawing otherwise.
// The customer's text is laid over the photo where the print would go.
export function Picture({ p, c = 0, text = '', eager }) {
  const col = p.colours?.[c] || p.colours?.[0] || { hex: '#1d1d1f', name: '' }
  if (!col.img) return <Art type={p.art || 'phonecase'} colour={col.hex} text={text} />
  return (
    <div className="pic">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.img key={col.img} src={col.img} alt={`${p.name}, ${col.name}`} loading={eager ? 'eager' : 'lazy'} draggable="false"
          initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} />
      </AnimatePresence>
      {text && (p.print
        ? <span className="print" style={{ left: p.print.x + '%', top: p.print.y + '%', color: ink(col.hex) }}>{text}</span>
        : <span className="print-tag">“{text}”</span>)}
    </div>
  )
}

export function Price({ p }) {
  const { price } = useStore()
  return p.salePriceEUR != null
    ? <span className="price"><span className="sale">{price(p.salePriceEUR)}</span> <s className="muted">{price(p.priceEUR)}</s></span>
    : <span className="price">{price(p.priceEUR)}</span>
}

export function Dots({ p, c, setC, big }) {
  return (
    <div className={big ? 'swatches' : 'dots'} role="radiogroup" aria-label="Colour">
      {p.colours.map((col, i) => (
        <motion.button key={i} type="button" role="radio" aria-checked={c === i} aria-label={col.name}
          className={big ? 'swatch' : 'dot'} style={{ background: col.hex }} title={col.name}
          onMouseEnter={big ? undefined : () => setC(i)} onFocus={() => setC(i)} onClick={(e) => { e.preventDefault(); setC(i) }}
          whileTap={{ scale: 0.88 }} whileHover={{ scale: 1.1 }}>
          {big && c === i && <motion.span layoutId="sw" className="swatch-ring" transition={spring} />}
        </motion.button>
      ))}
    </div>
  )
}

export function ProductCard({ p }) {
  const [c, setC] = useState(0)
  const n = p.options?.reduce((t, o) => t * o.values.length, p.colours.length) || p.colours.length
  return (
    <div className="card">
      <motion.a href={`#/p/${p.id}`} className="card-link" whileHover="hover" whileTap={{ scale: 0.98 }} aria-label={p.name}>
        <div className="card-art">
          <motion.div className="card-art-in" variants={{ hover: { scale: 1.05 } }} transition={spring}>
            <Picture p={p} c={c} />
          </motion.div>
          {p.salePriceEUR != null && <span className="tag">Sale</span>}
          {p.stock === 0 && <span className="tag tag-dark">Sold out</span>}
        </div>
        <div className="card-info">
          <h3>{p.name}</h3>
          <Price p={p} />
        </div>
      </motion.a>
      <div className="card-foot">
        {p.colours.length > 1 && <Dots p={p} c={c} setC={setC} />}
        <span className="muted small">{n > 1 ? `${n} options` : ''}</span>
      </div>
    </div>
  )
}

export function Shop({ cat }) {
  const { products } = useStore()
  const [sort, setSort] = useState('featured')
  const [q, setQ] = useState('')
  const active = categories.find((c) => c.id === cat)
  const list = useMemo(() => {
    let l = products.filter((p) => (!cat || p.category === cat) && (p.name + p.description).toLowerCase().includes(q.toLowerCase()))
    const u = (p) => p.salePriceEUR ?? p.priceEUR
    if (sort === 'low') l = [...l].sort((a, b) => u(a) - u(b))
    if (sort === 'high') l = [...l].sort((a, b) => u(b) - u(a))
    if (sort === 'featured') l = [...l].sort((a, b) => b.featured - a.featured)
    return l
  }, [products, cat, sort, q])

  return (
    <section className="wrap shop">
      <div className="shop-head">
        <h1>{active ? active.name : 'Everything'}</h1>
        <p className="lede">{active ? `${active.blurb} Made on the ${active.machine.toLowerCase()}.` : 'Clothing, printed accessories and engraved pieces, all made to order.'}</p>
      </div>
      <div className="filters">
        <nav className="tabs" aria-label="Category">
          {[{ id: '', name: 'All' }, ...categories].map((c) => (
            <a key={c.id || 'all'} href={c.id ? `#/shop/${c.id}` : '#/shop'} aria-current={(cat || '') === c.id ? 'page' : undefined}>
              {(cat || '') === c.id && <motion.span layoutId="tab" className="tab-pill" transition={spring} />}
              <span>{c.name}</span>
            </a>
          ))}
        </nav>
        <div className="filter-end">
          <input type="search" placeholder="Search" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Popular first</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </div>
      </div>
      <motion.div className="grid" layout>
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { ...spring, delay: Math.min(i, 8) * 0.04 } }}
              exit={{ opacity: 0, scale: 0.95 }} transition={spring}>
              <ProductCard p={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <p className="empty">Nothing matches “{q}”. Try another word.</p>}
    </section>
  )
}

export function Product({ id }) {
  const { products, addToCart, settings, price, unit } = useStore()
  const p = products.find((x) => x.id === id)
  const [c, setC] = useState(0)
  const [picked, setPicked] = useState({})
  const [text, setText] = useState('')
  const [qty, setQty] = useState(1)
  const [missing, setMissing] = useState(null)
  if (!p) return <section className="wrap shop"><h1>Not found</h1><p className="lede">This product was removed. <a className="link" href="#/shop">Back to the shop</a></p></section>

  const cat = categories.find((x) => x.id === p.category)
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
  const soldOut = p.stock === 0
  const opts = p.options || []
  const add = () => {
    const gap = opts.find((o) => !picked[o.label])
    if (gap) { setMissing((m) => ({ label: gap.label, n: (m?.n || 0) + 1 })); return }
    addToCart({ id: p.id, name: p.name, colour: p.colours[c]?.name, hex: p.colours[c]?.hex, c, options: picked, text: text.trim(), qty })
  }

  return (
    <>
      <section className="wrap pdp">
        <div className="pdp-media">
          <motion.div className="pdp-art" key={p.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', bounce: 0, duration: 0.6 }}>
            <Picture p={p} c={c} text={text} eager />
          </motion.div>
          {p.colours.length > 1 && p.colours.some((x) => x.img) && (
            <div className="thumbs" role="radiogroup" aria-label="Photos">
              {p.colours.map((col, i) => (
                <motion.button key={i} role="radio" aria-checked={c === i} aria-label={col.name} onClick={() => setC(i)} whileTap={{ scale: 0.94 }}>
                  <Picture p={p} c={i} />
                </motion.button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <a className="link small" href={`#/shop/${p.category}`}>← {cat?.name}</a>
          <h1>{p.name}</h1>
          <p className="pdp-price"><Price p={p} /></p>
          <p>{p.description}</p>

          {p.colours.length > 1 && (
            <fieldset>
              <legend>Colour <span className="muted">{p.colours[c]?.name}</span></legend>
              <Dots p={p} c={c} setC={setC} big />
            </fieldset>
          )}

          {opts.map((o) => (
            <motion.fieldset key={o.label + (missing?.label === o.label ? missing.n : '')}
              animate={{ x: missing?.label === o.label ? [0, -8, 8, -5, 5, 0] : 0 }} transition={{ duration: 0.35 }}>
              <legend>{o.label} {missing?.label === o.label && <span className="error-inline">Choose one</span>}</legend>
              {o.values.length > 8 ? (
                <select className="opt-select" value={picked[o.label] || ''} onChange={(e) => { setPicked({ ...picked, [o.label]: e.target.value }); setMissing(null) }}>
                  <option value="" disabled>Choose {o.label.toLowerCase()}</option>
                  {o.values.map((val) => <option key={val}>{val}</option>)}
                </select>
              ) : (
                <div className="sizes" role="radiogroup" aria-label={o.label}>
                  {o.values.map((val) => (
                    <button key={val} type="button" role="radio" aria-checked={picked[o.label] === val}
                      onClick={() => { setPicked({ ...picked, [o.label]: val }); setMissing(null) }}>
                      {picked[o.label] === val && <motion.span layoutId={'opt-' + o.label} className="size-pill" transition={spring} />}
                      <span>{val}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.fieldset>
          ))}

          {p.personalise && (
            <div className="field">
              <label htmlFor="pers">{p.personalise} <span className="muted">(optional)</span></label>
              <input id="pers" value={text} maxLength={18} placeholder="Type it and watch the preview" onChange={(e) => setText(e.target.value)} aria-describedby="pers-hint" />
              <span id="pers-hint" className="muted small">Up to 18 characters. For a logo or photo, order and reply to the confirmation email with the file.</span>
            </div>
          )}

          <div className="buy">
            <div className="stepper big">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One less">−</button>
              <span aria-live="polite">{qty}</span>
              <button onClick={() => setQty(qty + 1)} aria-label="One more">+</button>
            </div>
            <motion.button className="btn btn-grow" onClick={add} disabled={soldOut} {...press}>
              {soldOut ? 'Sold out' : `Add to basket · ${price(unit(p) * qty)}`}
            </motion.button>
          </div>

          <dl className="facts">
            <div><dt>Made on</dt><dd>The {cat?.machine.toLowerCase()}</dd></div>
            <div><dt>Making time</dt><dd>{settings.leadTime}</dd></div>
            <div><dt>Shipping</dt><dd>{price(settings.shippingEUR)}, free over {price(settings.freeShippingOverEUR)}</dd></div>
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section wrap" aria-labelledby="rel">
          <h2 id="rel" className="sec-title">Made on the same machine</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </>
  )
}
