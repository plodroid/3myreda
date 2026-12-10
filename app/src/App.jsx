import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { symbols, useRoute, useStore } from './store.jsx'
import Home from './Home.jsx'
import { Product, Shop } from './Shop.jsx'
import Owner from './Owner.jsx'
import { Picture } from './Shop.jsx'

export const spring = { type: 'spring', bounce: 0, duration: 0.45 }
export const press = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.97 }, transition: { type: 'spring', bounce: 0, duration: 0.25 } }

export default function App() {
  const route = useRoute()
  const { settings } = useStore()
  useEffect(() => { document.title = `${settings.storeName} — ${settings.tagline}` }, [settings.storeName, settings.tagline])

  let page
  if (route[0] === 'shop') page = <Shop cat={route[1]} />
  else if (route[0] === 'p') page = <Product id={route[1]} />
  else if (route[0] === 'owner') page = <Owner />
  else page = <Home />

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Nav route={route} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={route.join('/') || 'home'}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.4 }}>
          {page}
        </motion.main>
      </AnimatePresence>
      {route[0] !== 'owner' && <Footer />}
      <Cart />
      <Toast />
    </MotionConfig>
  )
}

function Nav({ route }) {
  const { settings, cart, setCartOpen, currency, setCurrency, toast } = useStore()
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const links = [['shop/clothing', 'Clothing'], ['shop/printed', 'Printed'], ['shop/engraved', 'Engraved']]
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = scrollY
    const on = () => { setHidden(scrollY > 120 && scrollY > last); last = scrollY }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  return (
    <motion.header className="nav" animate={{ y: hidden && !toast ? -80 : 0 }} transition={spring}>
      <a href="#/" className="wordmark">{settings.storeName}</a>
      <nav aria-label="Categories" className="nav-links">
        {links.map(([h, l]) => (
          <a key={h} href={`#/${h}`} aria-current={route.join('/') === h ? 'page' : undefined}>{l}</a>
        ))}
      </nav>
      <div className="nav-end">
        <Currency currency={currency} setCurrency={setCurrency} />
        <motion.button className="bag" onClick={() => setCartOpen(true)} {...press} aria-label={`Basket, ${count} items`}>
          Basket
          <AnimatePresence>
            {count > 0 && (
              <motion.span key={count} className="bag-count" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', bounce: 0.4, duration: 0.4 }}>{count}</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.header>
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
        {symbols[currency]} {currency}
        <motion.svg width="10" height="10" viewBox="0 0 10 10" animate={{ rotate: open ? 180 : 0 }} transition={spring} aria-hidden="true">
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.ul className="cur-menu" role="menu" initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}>
            {Object.keys(symbols).map((c) => (
              <li key={c} role="none">
                <button role="menuitemradio" aria-checked={currency === c} onClick={() => { setCurrency(c); setOpen(false) }}>
                  <span>{symbols[c]} {c}</span><span className="muted small">{{ EUR: 'Euro', USD: 'US dollar', GBP: 'Pound' }[c]}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function Cart() {
  const { cart, cartOpen, setCartOpen, products, price, unit, setQty, subtotal, shipping, settings, setCart } = useStore()
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setCartOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [setCartOpen])

  const lines = cart.map((l) => ({ ...l, p: products.find((p) => p.id === l.id) })).filter((l) => l.p)
  const total = subtotal + shipping
  const order = () => {
    const body = lines.map((l) => `${l.qty} × ${l.p.name}, ${[l.colour, ...Object.entries(l.options || {}).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join(', ')}${l.text ? `, text: "${l.text}"` : ''} — ${price(unit(l.p) * l.qty)}`).join('\n')
    const msg = `Hello ${settings.storeName},\n\nI'd like to order:\n\n${body}\n\nShipping: ${price(shipping)}\nTotal: ${price(total)}\n\nName:\nAddress:\n`
    location.href = `mailto:${settings.email}?subject=${encodeURIComponent('New order')}&body=${encodeURIComponent(msg)}`
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="scrim" onClick={() => setCartOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="sheet" role="dialog" aria-modal="true" aria-label="Basket"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, i) => (i.offset.x > 120 || i.velocity.x > 500) && setCartOpen(false)}>
            <div className="sheet-head">
              <h2>Basket</h2>
              <button className="link" onClick={() => setCartOpen(false)} autoFocus>Close</button>
            </div>
            {lines.length === 0 ? (
              <div className="empty">
                <p>Nothing in here yet.</p>
                <a className="btn" href="#/shop" onClick={() => setCartOpen(false)}>Browse the shop</a>
              </div>
            ) : (
              <>
                <ul className="lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={spring}>
                        <div className="line-art" style={{ background: 'var(--surface)' }}>
                          <Picture p={l.p} c={l.c} />
                        </div>
                        <div className="line-info">
                          <strong>{l.p.name}</strong>
                          <span className="muted">{[l.colour, ...Object.values(l.options || {}), l.text && `“${l.text}”`].filter(Boolean).join(' · ')}</span>
                          <div className="stepper">
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="One less">−</button>
                            <span aria-live="polite">{l.qty}</span>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="One more">+</button>
                          </div>
                        </div>
                        <span className="line-price">{price(unit(l.p) * l.qty)}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <dl className="totals">
                  <div><dt>Subtotal</dt><dd>{price(subtotal)}</dd></div>
                  <div><dt>Shipping</dt><dd>{shipping ? price(shipping) : 'Free'}</dd></div>
                  {shipping > 0 && <p className="muted small">Free shipping over {price(settings.freeShippingOverEUR)}.</p>}
                  <div className="grand"><dt>Total</dt><dd>{price(total)}</dd></div>
                </dl>
                <motion.button className="btn btn-full" onClick={order} {...press}>Send order</motion.button>
                <p className="muted small">Your order is emailed to {settings.storeName}. They reply with a payment link and the date it ships.</p>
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
          <motion.button className="toast" onClick={() => setCartOpen(true)}
            initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.45 }}>
            {toast} added. View basket
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

function Footer() {
  const { settings } = useStore()
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h2 className="footer-h">Questions or a big order?</h2>
          <p>Team kits, shop merch and event pieces are made in batches. Email and get a quote within a day.</p>
          <a className="btn" href={`mailto:${settings.email}`}>{settings.email}</a>
        </div>
        <nav aria-label="Footer">
          <a href="#/shop">All products</a>
          <a href="#/shop/clothing">Clothing</a>
          <a href="#/shop/printed">Printed</a>
          <a href="#/shop/engraved">Engraved</a>
          <a href="#/owner">Owner</a>
        </nav>
        <p className="muted">Made in {settings.location}. {settings.leadTime}. Prices in EUR, shown in USD or GBP at the store's rate.<br />Sample photos: Magento sample data (OSL 3.0) and Unsplash.</p>
      </div>
      <p className="footer-name" aria-hidden="true">{settings.storeName}</p>
    </footer>
  )
}
