import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { go, symbols, useRoute, useStore } from './store.jsx'
import { Product, Shop, Tile } from './Shop.jsx'
import Checkout from './Checkout.jsx'
import Account from './Account.jsx'
import Owner from './Owner.jsx'

export const spring = { type: 'spring', bounce: 0.25, duration: 0.5 }
export const snappy = { type: 'spring', bounce: 0, duration: 0.35 }
export const press = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.95 }, transition: { type: 'spring', bounce: 0.4, duration: 0.3 } }

export default function App() {
  const route = useRoute()
  const { settings } = useStore()
  useEffect(() => { document.title = `${settings.storeName} — custom printed and engraved` }, [settings.storeName])

  const kind = !route[0] || route[0] === 'c' ? 'shop' : route[0]
  const page = {
    shop: <Shop cat={route[0] === 'c' ? route[1] : ''} />,
    p: <Product id={route[1]} />,
    checkout: <Checkout />,
    account: <Account />,
    owner: <Owner />,
  }[kind] || <Shop cat="" />

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Nav kind={kind} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={kind + (kind === 'p' ? route[1] : '')}
          initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.99 }}
          transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}>
          {page}
        </motion.main>
      </AnimatePresence>
      {kind !== 'owner' && <Footer />}
      <Cart />
      <Toast />
      <Fly />
    </MotionConfig>
  )
}

const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
export const icons = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />,
}

function Nav({ kind }) {
  const { settings, cart, setCartOpen, currency, setCurrency, user, query, setQuery } = useStore()
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  useEffect(() => { if (open) input.current?.focus() }, [open])
  useEffect(() => { if (kind !== 'shop') { setQuery(''); setOpen(false) } }, [kind]) // eslint-disable-line
  const type = (v) => { setQuery(v); if (kind !== 'shop') go('') }

  return (
    <header className="nav">
      <a href="#/" className="wordmark" onClick={() => setQuery('')}>{settings.storeName}</a>
      <motion.div className={`search ${open ? 'open' : ''}`} layout transition={snappy}>
        <motion.button layout="position" className="icon-btn" aria-label="Search products" onClick={() => setOpen(true)} whileTap={{ scale: 0.85, rotate: -15 }}>
          <Icon d={icons.search} />
        </motion.button>
        <AnimatePresence>
          {open && (
            <motion.input key="q" ref={input} type="search" placeholder="Search products" value={query} aria-label="Search products"
              initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'var(--search-w)' }} exit={{ opacity: 0, width: 0 }} transition={snappy}
              onChange={(e) => type(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), setOpen(false))}
              onBlur={() => !query && setOpen(false)} />
          )}
        </AnimatePresence>
        {open && query && (
          <motion.button className="icon-btn small-x" aria-label="Clear search" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}
            onClick={() => { setQuery(''); input.current?.focus() }}><Icon d={icons.x} size={16} /></motion.button>
        )}
      </motion.div>
      <div className="nav-end">
        <Currency currency={currency} setCurrency={setCurrency} />
        <motion.a href="#/account" className="icon-btn acct" aria-label={user ? 'Your account' : 'Sign in'} {...press}>
          {user ? (user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span className="initial">{(user.displayName || user.email || '?')[0].toUpperCase()}</span>) : <Icon d={icons.user} />}
        </motion.a>
        <motion.button id="bag" className="bag" onClick={() => setCartOpen(true)} {...press} aria-label={`Basket, ${count} items`}>
          Basket
          <AnimatePresence>
            {count > 0 && (
              <motion.span key={count} className="bag-count" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }} transition={{ type: 'spring', bounce: 0.6, duration: 0.5 }}>{count}</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  )
}

// Shows only the current currency (EUR by default). Tapping it opens the other two.
function Currency({ currency, setCurrency }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target) || e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', close); addEventListener('keydown', close)
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', close) }
  }, [open])
  return (
    <div className="cur" ref={ref}>
      <motion.button className="cur-btn" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} {...press}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={currency} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={snappy}>
            {symbols[currency]} {currency}
          </motion.span>
        </AnimatePresence>
        <motion.svg width="10" height="10" viewBox="0 0 10 10" animate={{ rotate: open ? 180 : 0 }} transition={spring} aria-hidden="true">
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.ul className="cur-menu" role="menu" initial={{ opacity: 0, scale: 0.8, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -6 }} transition={{ type: 'spring', bounce: 0.3, duration: 0.4 }}>
            {Object.keys(symbols).map((c, i) => (
              <motion.li key={c} role="none" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.04 * i } }}>
                <button role="menuitemradio" aria-checked={currency === c} onClick={() => { setCurrency(c); setOpen(false) }}>
                  <span>{symbols[c]} {c}</span><span className="small">{{ EUR: 'Euro', USD: 'US dollar', GBP: 'Pound' }[c]}</span>
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function Cart() {
  const { lines, cartOpen, setCartOpen, price, unit, setQty, subtotal, shipping, settings, setCart } = useStore()
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setCartOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [setCartOpen])
  const total = subtotal + shipping

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="scrim" onClick={() => setCartOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="sheet" role="dialog" aria-modal="true" aria-label="Basket"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, i) => (i.offset.x > 120 || i.velocity.x > 500) && setCartOpen(false)}>
            <div className="sheet-head">
              <h2>Basket</h2>
              <button className="link" onClick={() => setCartOpen(false)} autoFocus>Close</button>
            </div>
            {lines.length === 0 ? (
              <motion.div className="empty" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
                <motion.div className="empty-bag" animate={{ rotate: [0, -8, 8, -4, 0] }} transition={{ duration: 0.8, delay: 0.2 }}><Icon d={icons.bag} size={40} /></motion.div>
                <p>Nothing in here yet.</p>
                <a className="btn" href="#/" onClick={() => setCartOpen(false)}>Start shopping</a>
              </motion.div>
            ) : (
              <>
                <ul className="lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l, i) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0, transition: { ...spring, delay: i * 0.05 } }}
                        exit={{ opacity: 0, x: 80, scale: 0.9 }} transition={spring}>
                        <div className="line-art"><Tile p={l.p} c={l.c} small /></div>
                        <div className="line-info">
                          <strong>{l.p.name}</strong>
                          <span className="muted">{[l.colour, ...Object.values(l.options || {})].filter(Boolean).join(' · ')}</span>
                          <div className="stepper">
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="One less">−</button>
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span key={l.qty} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} aria-live="polite">{l.qty}</motion.span>
                            </AnimatePresence>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="One more">+</button>
                          </div>
                        </div>
                        <span className="line-price">{price(unit(l.p) * l.qty)}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <motion.dl className="totals" layout>
                  <div><dt>Subtotal</dt><dd>{price(subtotal)}</dd></div>
                  <div><dt>Shipping</dt><dd>{shipping ? price(shipping) : 'Free'}</dd></div>
                  {shipping > 0 && (
                    <div className="free-bar" aria-label="Progress to free shipping">
                      <motion.span initial={{ width: 0 }} animate={{ width: Math.min(100, (subtotal / settings.freeShippingOverEUR) * 100) + '%' }} transition={spring} />
                    </div>
                  )}
                  {shipping > 0 && <p className="muted small">{price(settings.freeShippingOverEUR - subtotal)} more for free shipping.</p>}
                  <div className="grand"><dt>Total</dt><dd>{price(total)}</dd></div>
                </motion.dl>
                <motion.a className="btn btn-full" href="#/checkout" onClick={() => setCartOpen(false)} {...press}>Send order</motion.a>
                <button className="link small" onClick={() => setCart([])}>Empty basket</button>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Toast() {
  const { toast, setCartOpen } = useStore()
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.button key={toast.n} className="toast" onClick={() => setCartOpen(true)}
            initial={{ y: 60, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', bounce: 0.45, duration: 0.55 }}>
            <span className="toast-tick">✓</span> {toast.name} added. View basket
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

// A dot that flies from the "Add to basket" button into the basket.
export const fly = (from, colour) => dispatchEvent(new CustomEvent('fly', { detail: { from, colour } }))
function Fly() {
  const [dots, setDots] = useState([])
  useEffect(() => {
    const on = (e) => {
      const to = document.getElementById('bag')?.getBoundingClientRect()
      const f = e.detail.from.getBoundingClientRect()
      if (!to) return
      const d = { id: Date.now(), colour: e.detail.colour, x0: f.left + f.width / 2, y0: f.top + f.height / 2, x1: to.left + to.width / 2, y1: to.top + to.height / 2 }
      setDots((x) => [...x, d])
      setTimeout(() => setDots((x) => x.filter((y) => y.id !== d.id)), 900)
    }
    addEventListener('fly', on)
    return () => removeEventListener('fly', on)
  }, [])
  return dots.map((d) => (
    <motion.span key={d.id} className="fly" style={{ background: d.colour, left: 0, top: 0 }}
      initial={{ x: d.x0, y: d.y0, scale: 1 }}
      animate={{ x: [d.x0, (d.x0 + d.x1) / 2, d.x1], y: [d.y0, Math.min(d.y0, d.y1) - 160, d.y1], scale: [1, 1.4, 0.3] }}
      transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }} />
  ))
}

function Footer() {
  const { settings } = useStore()
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h2 className="footer-h">Big order or custom idea?</h2>
          <p>Team kits, shop merch, event pieces and anything with a case. Email us and get a quote within a day.</p>
          <a className="btn" href={`mailto:${settings.email}`}>{settings.email}</a>
        </div>
        <nav aria-label="Footer">
          <a href="#/c/clothing">Clothing</a>
          <a href="#/c/printed">Printed</a>
          <a href="#/c/engraved">Engraved</a>
          <a href="#/account">Account</a>
          <a href="#/owner">Owner</a>
        </nav>
        <p className="muted">Made in {settings.location}. {settings.leadTime}. Prices in EUR, shown in USD or GBP at the shop's rate.</p>
      </div>
      <motion.p className="footer-name" aria-hidden="true" initial={{ y: 80, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.3, duration: 1 }}>{settings.storeName}</motion.p>
    </footer>
  )
}
