import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useStore } from './store.jsx'
import { Tile } from './Shop.jsx'
import { press, spring } from './App.jsx'

// Demo checkout: nothing is charged and no card details are saved or sent anywhere.
const countries = ['Algeria', 'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom', 'United States']
const steps = ['Details', 'Delivery', 'Payment']
const TEST_CARD = '4242424242424242'

export function validate(step, f) {
  const e = {}
  if (step === 0) {
    if (!f.name.trim()) e.name = 'Add your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Add a valid email.'
  }
  if (step === 1) {
    if (!f.address.trim()) e.address = 'Add your street and number.'
    if (!f.city.trim()) e.city = 'Add your city.'
    if (!f.postcode.trim()) e.postcode = 'Add your postcode.'
  }
  if (step === 2) {
    if (f.card.replace(/\s/g, '') !== TEST_CARD) e.card = 'This is a demo shop. Use the test card 4242 4242 4242 4242.'
    if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(f.exp)) e.exp = 'Use MM/YY.'
    if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = '3 or 4 digits.'
  }
  return e
}

export default function Checkout() {
  const { lines, price, unit, subtotal, shipping, user, setOrders, setCart } = useStore()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null)
  const [f, setF] = useState({
    name: user?.displayName || '', email: user?.email || '', phone: '', address: '', city: '', postcode: '', country: 'France', notes: '',
    card: '4242 4242 4242 4242', exp: '12/30', cvc: '123',
  })
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: undefined }) }
  const total = subtotal + shipping

  if (done) return <Done order={done} />
  if (!lines.length) return (
    <section className="wrap checkout-empty">
      <h1>Your basket is empty</h1>
      <p className="lede">Add something first, then come back to send your order.</p>
      <a className="btn" href="#/">Back to the shop</a>
    </section>
  )

  const next = (e) => {
    e.preventDefault()
    const v = validate(step, f)
    setErr(v)
    if (Object.keys(v).length) return
    if (step < 2) { setDir(1); setStep(step + 1); scrollTo({ top: 0, behavior: 'smooth' }); return }
    setBusy(true)
    setTimeout(() => {
      const order = {
        id: 'N' + Math.random().toString(36).slice(2, 8).toUpperCase(), date: new Date().toISOString(), uid: user?.uid || null,
        name: f.name, email: f.email, country: f.country, total, items: lines.map((l) => ({ name: l.p.name, qty: l.qty, colour: l.colour, options: l.options })),
      }
      setOrders((o) => [order, ...o])
      setCart([])
      setDone(order)
      scrollTo({ top: 0 })
    }, 1500)
  }
  const back = () => { setDir(-1); setStep(step - 1); scrollTo({ top: 0, behavior: 'smooth' }) }
  const F = ({ k, label, ...rest }) => (
    <label className={err[k] ? 'bad' : ''}>{label}
      <input value={f[k]} onChange={set(k)} aria-invalid={!!err[k]} {...rest} />
      <AnimatePresence>{err[k] && <motion.span className="error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err[k]}</motion.span>}</AnimatePresence>
    </label>
  )

  return (
    <section className="wrap checkout">
      <div>
        <h1>Checkout</h1>
        <ol className="steps" aria-label="Checkout steps">
          {steps.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : ''}>
              {i === step && <motion.span layoutId="step-pill" className="step-pill" transition={spring} />}
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <form onSubmit={next} className="editor" noValidate>
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} className="step-body"
              initial={{ x: 60 * dir, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60 * dir, opacity: 0 }} transition={spring}>
              {step === 0 && <>
                {F({ k: 'name', label: 'Full name', autoComplete: 'name' })}
                {F({ k: 'email', label: 'Email', type: 'email', autoComplete: 'email' })}
                {F({ k: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel' })}
              </>}
              {step === 1 && <>
                {F({ k: 'address', label: 'Street and number', autoComplete: 'street-address' })}
                <div className="two">
                  {F({ k: 'city', label: 'City', autoComplete: 'address-level2' })}
                  {F({ k: 'postcode', label: 'Postcode', autoComplete: 'postal-code' })}
                </div>
                <label>Country
                  <select value={f.country} onChange={set('country')}>{countries.map((c) => <option key={c}>{c}</option>)}</select>
                </label>
                <label>Notes for the maker (optional)
                  <textarea rows="3" value={f.notes} onChange={set('notes')} placeholder="Your design, a QR link, the text to engrave…" />
                </label>
              </>}
              {step === 2 && <>
                <p className="demo-note">Demo checkout: no money is taken and card details are never saved. The test card is already filled in.</p>
                {F({ k: 'card', label: 'Card number', inputMode: 'numeric', autoComplete: 'off' })}
                <div className="two">
                  {F({ k: 'exp', label: 'Expiry (MM/YY)', autoComplete: 'off' })}
                  {F({ k: 'cvc', label: 'CVC', inputMode: 'numeric', autoComplete: 'off' })}
                </div>
              </>}
            </motion.div>
          </AnimatePresence>
          <div className="ed-actions">
            {step > 0 && <button type="button" className="btn btn-ghost" onClick={back}>Back</button>}
            <motion.button className="btn btn-grow" disabled={busy} {...press}>
              {busy ? <span className="spinner" aria-label="Placing order" /> : step < 2 ? 'Continue' : `Place order · ${price(total)}`}
            </motion.button>
          </div>
        </form>
      </div>

      <aside className="summary">
        <h2>Your order</h2>
        <ul className="lines">
          {lines.map((l) => (
            <li key={l.key}>
              <div className="line-art"><Tile p={l.p} c={l.c} small /></div>
              <div className="line-info"><strong>{l.qty} × {l.p.name}</strong><span className="muted">{[l.colour, ...Object.values(l.options || {})].join(' · ')}</span></div>
              <span className="line-price">{price(unit(l.p) * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="totals">
          <div><dt>Subtotal</dt><dd>{price(subtotal)}</dd></div>
          <div><dt>Shipping</dt><dd>{shipping ? price(shipping) : 'Free'}</dd></div>
          <div className="grand"><dt>Total</dt><dd>{price(total)}</dd></div>
        </dl>
      </aside>
    </section>
  )
}

function Done({ order }) {
  const { price } = useStore()
  const bits = Array.from({ length: 18 }, (_, i) => i)
  const cols = ['#2453d6', '#d6461a', '#9a6a00', '#1f9d55', '#c3b3e6']
  return (
    <section className="wrap done">
      <div className="done-mark">
        {bits.map((i) => {
          const a = (i / bits.length) * Math.PI * 2
          return <motion.i key={i} style={{ background: cols[i % cols.length] }} initial={{ x: 0, y: 0, scale: 0 }}
            animate={{ x: Math.cos(a) * 130, y: Math.sin(a) * 130, scale: [0, 1.2, 0] }} transition={{ duration: 1.1, delay: 0.35, ease: 'easeOut' }} />
        })}
        <motion.svg viewBox="0 0 80 80" width="120" height="120" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, duration: 0.6 }}>
          <circle cx="40" cy="40" r="38" fill="#1f9d55" />
          <motion.path d="M24 41l11 11 21-23" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.3 }} />
        </motion.svg>
      </div>
      <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.4 }}>Order sent</motion.h1>
      <motion.p className="lede" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.5 }}>
        Order {order.id} for {price(order.total)}. This is a demo, so nothing was charged and no email was sent.
      </motion.p>
      <motion.div className="row-gap" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.6 }}>
        <a className="btn" href="#/">Keep shopping</a>
        <a className="btn btn-ghost" href="#/account">See my orders</a>
      </motion.div>
    </section>
  )
}
