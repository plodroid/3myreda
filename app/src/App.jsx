import { AnimatePresence, MotionConfig, motion, useDragControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Lenis from 'lenis'
import { symbols, useRoute, useStore } from './store.jsx'
import { LANGS } from './i18n.js'
import { isOwner, OWNER_EMAILS } from './data.js'
import { sendMessage } from './cloud.js'
import { Product, Shop, Tile } from './Shop.jsx'
import Checkout from './Checkout.jsx'
import Account from './Account.jsx'
import Owner from './Owner.jsx'

// Motion: soft and quick. No bounce on things that move around the page.
export const ease = [0.22, 1, 0.36, 1]
export const spring = { type: 'spring', bounce: 0.1, duration: 0.45 }
export const snappy = { type: 'spring', bounce: 0, duration: 0.35 }
export const smooth = { duration: 0.4, ease }
export const press = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.96 }, transition: { type: 'spring', bounce: 0, duration: 0.3 } }

const flagFiles = import.meta.glob('../../node_modules/flag-icons/flags/4x3/{gb,fr,es,de,it,pt,nl,pl,se,dk,no,fi,is,ie,gr,cz,sk,hu,ro,bg,hr,rs,si,ee,lv,lt,mt,es-ct,al,mk,ua,ru,tr,dz,il,cn,jp,kr,in,id,vn,th}.svg', { eager: true, query: '?url', import: 'default' })
export const flag = (code) => flagFiles[`../../node_modules/flag-icons/flags/4x3/${code}.svg`]

export default function App() {
  const route = useRoute()
  const { settings } = useStore()
  useEffect(() => { document.title = `${settings.storeName} — custom printed and engraved` }, [settings.storeName])
  // Smooth wheel scrolling on desktop; touch keeps the phone's own scroll.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf) })
    window.__lenis = lenis
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [])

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
      <Nav />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={kind + (kind === 'p' ? route[1] : '')}
          initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease } }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.18, ease } }}
          onAnimationComplete={(d) => d.filter === 'blur(0px)' && (document.getElementById('main').style.filter = '')}>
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
  trash: <><path d="M5 7h14" /><path d="M10 7V5h4v2" /><path d="M7 7l1 13h8l1-13" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>,
  chat: <path d="M4 5h16v11H9l-5 4V5Z" />,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
}
export { Icon }

function Nav() {
  const { settings, cart, setCartOpen, user, setQuery, t } = useStore()
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const [floating, setFloating] = useState(false)
  useEffect(() => {
    const on = () => setFloating(scrollY > 24)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav${floating ? ' floating' : ''}`}>
      <a href="#/" className="wordmark" onClick={() => setQuery('')}>{settings.storeName}</a>
      <div className="nav-end">
        {OWNER_EMAILS.length > 0 && isOwner(user) && <a className="owner-pill" href="#/owner"><Icon d={icons.edit} size={16} /> Edit shop</a>}
        <Language />
        <Currency />
        <motion.a href="#/account" className="icon-btn acct" aria-label={user ? 'Account' : t('signIn')} {...press}>
          {user ? (user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span className="initial">{(user.displayName || user.email || '?')[0].toUpperCase()}</span>) : <Icon d={icons.user} />}
        </motion.a>
        <motion.button id="bag" className="bag" onClick={() => setCartOpen(true)} {...press} aria-label={`${t('basket')}, ${count}`}>
          <span className="bag-label">{t('basket')}</span><span className="bag-icon"><Icon d={icons.bag} size={18} /></span>
          <AnimatePresence>
            {count > 0 && (
              <motion.span key={count} className="bag-count" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }}>{count}</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  )
}

function useClickAway(open, setOpen) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    // taps inside a bottom sheet (rendered outside this element) must not count as "away"
    const close = (e) => { if ((!ref.current?.contains(e.target) && !e.target.closest?.('[data-menu]')) || e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', close); addEventListener('keydown', close)
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', close) }
  }, [open, setOpen])
  return ref
}
const menuMotion = { initial: { opacity: 0, y: -6, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -4, scale: 0.98 }, transition: { duration: 0.18, ease } }

export function useMobile() {
  const q = '(max-width: 760px)'
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q), f = () => setM(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return m
}

// Stops the page scrolling behind a sheet.
function useScrollLock(on) {
  useEffect(() => {
    if (!on) return
    window.__lenis?.stop()
    const el = document.documentElement, prev = el.style.overflow
    el.style.overflow = 'hidden'
    return () => { el.style.overflow = prev; window.__lenis?.start() }
  }, [on])
}

// A dropdown on desktop; on a phone the same content slides up as a bottom sheet you can drag away.
function Pop({ open, onClose, label, className = '', children }) {
  const mobile = useMobile()
  const controls = useDragControls()
  useScrollLock(open && mobile)
  if (!mobile) {
    return (
      <AnimatePresence>
        {open && <motion.div className={`cur-menu ${className}`} data-menu data-lenis-prevent role="menu" {...menuMotion}>{children}</motion.div>}
      </AnimatePresence>
    )
  }
  return createPortal(
    <>
      <AnimatePresence>
        {open && <motion.div key="s" className="scrim scrim-menu" data-menu onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.div key="m" className={`menu-sheet ${className}`} data-menu data-lenis-prevent role="dialog" aria-modal="true" aria-label={label}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
            drag="y" dragControls={controls} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}>
            <div className="sheet-grip" onPointerDown={(e) => controls.start(e)} aria-hidden="true"><i /></div>
            <div className="menu-title">{label}</div>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  )
}

function Language() {
  const { lang, setLang } = useStore()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useClickAway(open, setOpen)
  const cur = LANGS[lang] || LANGS.en
  const mobile = useMobile()
  const list = Object.entries(LANGS).filter(([c, v]) => !q || (v[0] + ' ' + c).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="cur" ref={ref}>
      <motion.button className="cur-btn" onClick={() => { setOpen(!open); setQ('') }} aria-haspopup="menu" aria-expanded={open} aria-label={`Language: ${cur[0]}`} {...press}>
        <img className="flag" src={flag(cur[1])} alt="" />
        <span className="lang-code">{(LANGS[lang] ? lang : 'en').toUpperCase()}</span>
      </motion.button>
      <Pop open={open} onClose={() => setOpen(false)} label="Language" className="lang-menu">
        <input className="lang-filter" placeholder="Search language" value={q} onChange={(e) => setQ(e.target.value)} autoFocus={!mobile} aria-label="Search language" />
        <ul>
          {list.map(([c, v]) => (
            <li key={c} role="none">
              <button role="menuitemradio" aria-checked={lang === c} onClick={() => { setLang(c); setOpen(false) }}>
                <img className="flag" src={flag(v[1])} alt="" /><span>{v[0]}</span>
              </button>
            </li>
          ))}
        </ul>
      </Pop>
    </div>
  )
}

// Shows only the current currency (EUR by default). Tapping it opens the other two.
function Currency() {
  const { currency, setCurrency } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useClickAway(open, setOpen)
  return (
    <div className="cur" ref={ref}>
      <motion.button className="cur-btn" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} {...press}>
        {symbols[currency]} {currency}
        <motion.svg width="10" height="10" viewBox="0 0 10 10" animate={{ rotate: open ? 180 : 0 }} transition={snappy} aria-hidden="true">
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </motion.button>
      <Pop open={open} onClose={() => setOpen(false)} label="Currency">
        <ul>
          {Object.keys(symbols).map((c) => (
            <li key={c} role="none">
              <button role="menuitemradio" aria-checked={currency === c} onClick={() => { setCurrency(c); setOpen(false) }}>
                <span>{symbols[c]} {c}</span><span className="small">{{ EUR: 'Euro', USD: 'US dollar', GBP: 'Pound' }[c]}</span>
              </button>
            </li>
          ))}
        </ul>
      </Pop>
    </div>
  )
}

function Cart() {
  const { lines, cartOpen, setCartOpen, price, unit, setQty, subtotal, shipping, settings, setCart, t } = useStore()
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setCartOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [setCartOpen])
  const total = subtotal + shipping
  useScrollLock(cartOpen)

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="scrim" onClick={() => setCartOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="sheet" data-lenis-prevent role="dialog" aria-modal="true" aria-label={t('basket')}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, i) => (i.offset.x > 120 || i.velocity.x > 500) && setCartOpen(false)}>
            <div className="sheet-head">
              <h2>{t('basket')}</h2>
              <button className="link" onClick={() => setCartOpen(false)} autoFocus>{t('close')}</button>
            </div>
            {lines.length === 0 ? (
              <div className="empty">
                <span className="empty-bag"><Icon d={icons.bag} size={40} /></span>
                <p>{t('emptyBasket')}</p>
                <a className="btn" href="#/" onClick={() => setCartOpen(false)}>{t('startShopping')}</a>
              </div>
            ) : (
              <>
                <ul className="lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }} transition={smooth}>
                        <div className="line-art"><Tile p={l.p} c={l.c} small /></div>
                        <div className="line-info">
                          <strong>{l.p.name}</strong>
                          <span className="muted">{[l.colour, ...Object.values(l.options || {})].filter(Boolean).join(' · ')}</span>
                          <div className="stepper">
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="−1">−</button>
                            <span aria-live="polite">{l.qty}</span>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="+1">+</button>
                          </div>
                        </div>
                        <span className="line-price">{price(unit(l.p) * l.qty)}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <dl className="totals">
                  <div><dt>{t('subtotal')}</dt><dd>{price(subtotal)}</dd></div>
                  <div><dt>{t('shipping')}</dt><dd>{shipping ? price(shipping) : t('free')}</dd></div>
                  {shipping > 0 && (
                    <div className="free-bar" aria-hidden="true">
                      <motion.span initial={{ width: 0 }} animate={{ width: Math.min(100, (subtotal / settings.freeShippingOverEUR) * 100) + '%' }} transition={smooth} />
                    </div>
                  )}
                  {shipping > 0 && <p className="muted small">{t('shipping')}: {t('freeOver', { x: price(settings.freeShippingOverEUR) })}</p>}
                  <div className="grand"><dt>{t('total')}</dt><dd>{price(total)}</dd></div>
                </dl>
                <motion.a className="btn btn-full" href="#/checkout" onClick={() => setCartOpen(false)} {...press}>{t('sendOrder')}</motion.a>
                <button className="icon-btn cart-clear" aria-label="Clear basket" title="Clear basket" onClick={() => setCart([])}><Icon d={icons.trash} /></button>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Toast() {
  const { toast, setCartOpen, t } = useStore()
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.button key={toast.n} className="toast" onClick={() => setCartOpen(true)}
            initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: 0.3, ease }}>
            <span className="toast-tick">✓</span> {toast.name} · {t('added')}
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
      animate={{ x: [d.x0, (d.x0 + d.x1) / 2, d.x1], y: [d.y0, Math.min(d.y0, d.y1) - 160, d.y1], scale: [1, 1.3, 0.3] }}
      transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }} />
  ))
}

function Footer() {
  const { settings, categories, catName, user, t } = useStore()
  const [m, setM] = useState({ name: '', email: '', text: '' })
  const [state, setState] = useState('')
  useEffect(() => { if (user) setM((x) => ({ ...x, name: x.name || user.displayName || '', email: x.email || user.email || '' })) }, [user])
  const send = async (e) => {
    e.preventDefault()
    if (!m.text.trim() || !/^\S+@\S+\.\S+$/.test(m.email)) { setState('bad'); return }
    setState('busy')
    try { await sendMessage({ name: m.name.trim(), email: m.email.trim(), text: m.text.trim(), uid: user?.uid || null }); setState('sent'); setM({ ...m, text: '' }) } catch { setState('error') }
  }
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-contact">
          <h2 className="footer-h">{t('bigOrder')}</h2>
          <form className="contact" onSubmit={send} noValidate>
            <div className="two">
              <input placeholder={t('fullName')} value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} aria-label={t('fullName')} autoComplete="name" />
              <input type="email" placeholder={t('email')} value={m.email} onChange={(e) => setM({ ...m, email: e.target.value })} aria-label={t('email')} autoComplete="email" />
            </div>
            <textarea rows="3" placeholder={t('message')} value={m.text} onChange={(e) => setM({ ...m, text: e.target.value })} aria-label={t('message')} />
            <div className="row-gap">
              <motion.button className="btn" disabled={state === 'busy'} {...press}>{state === 'busy' ? <span className="spinner" /> : t('sendMessage')}</motion.button>
              <AnimatePresence mode="wait">
                {state === 'sent' && <motion.span key="s" className="ok" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>{t('sent')}</motion.span>}
                {state === 'bad' && <motion.span key="b" className="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{t('email')} · {t('message')}</motion.span>}
                {state === 'error' && <motion.span key="e" className="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Couldn’t send. Try again.</motion.span>}
              </AnimatePresence>
            </div>
          </form>
        </div>
        <nav aria-label="Footer">
          {categories.map((c) => <a key={c.id} href={`#/c/${c.id}`}>{catName(c)}</a>)}
          <a href="#/account">{user ? t('myOrders') : t('signIn')}</a>
          <a href="#/owner">Owner</a>
        </nav>
        <div className="footer-meta">
          <p>{t('madeIn')}</p>
          <p className="muted small">© {new Date().getFullYear()} {settings.storeName}</p>
        </div>
      </div>
      <p className="footer-name" aria-hidden="true">{settings.storeName}</p>
    </footer>
  )
}
