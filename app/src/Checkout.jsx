import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useStore } from './store.jsx'
import { placeOrder } from './cloud.js'
import { Tile } from './Shop.jsx'
import { ease, press, smooth, snappy } from './App.jsx'

// Demo checkout: nothing is charged and card details are never saved or sent anywhere.
const countries = ['Algeria', 'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'United Kingdom', 'United States']
const TEST_CARD = '4242424242424242'

export function validate(step, f) {
  const e = {}
  if (step === 0) {
    if (!f.name.trim()) e.name = 1
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 1
  }
  if (step === 1) {
    if (!f.address.trim()) e.address = 1
    if (!f.city.trim()) e.city = 1
    if (!f.postcode.trim()) e.postcode = 1
  }
  if (step === 2) {
    if (f.card.replace(/\s/g, '') !== TEST_CARD) e.card = 'This is a demo shop. Use the test card 4242 4242 4242 4242.'
    if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(f.exp)) e.exp = 'MM/YY'
    if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = '123'
  }
  return e
}

export default function Checkout() {
  const { lines, price, unit, subtotal, shipping, user, setCart, currency, t } = useStore()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState('')
  const [done, setDone] = useState(null)
  const [f, setF] = useState({
    name: user?.displayName || '', email: user?.email || '', phone: '', address: '', city: '', postcode: '', country: 'France', notes: '',
    card: '4242 4242 4242 4242', exp: '12/30', cvc: '123',
  })
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: undefined }) }
  const total = subtotal + shipping
  const steps = [t('details'), t('delivery'), t('payment')]

  if (done) return <Done order={done} />
  if (!lines.length) return (
    <section className="wrap checkout-empty">
      <h1>{t('emptyBasket')}</h1>
      <a className="btn" href="#/">{t('startShopping')}</a>
    </section>
  )

  const next = async (e) => {
    e.preventDefault()
    const v = validate(step, f)
    setErr(v)
    if (Object.keys(v).length) return
    if (step < 2) { setDir(1); setStep(step + 1); scrollTo({ top: 0, behavior: 'smooth' }); return }
    setBusy(true); setFail('')
    const order = {
      id: 'N' + Math.random().toString(36).slice(2, 8).toUpperCase(), date: new Date().toISOString(), uid: user?.uid || null,
      name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), address: f.address.trim(), city: f.city.trim(), postcode: f.postcode.trim(),
      country: f.country, notes: f.notes.trim(), currency, total: Math.round(total * 100) / 100, done: false,
      items: lines.map((l) => ({ id: l.p.id, name: l.p.name, qty: l.qty, colour: l.colour || '', options: l.options || {}, unitEUR: unit(l.p) })),
    }
    try {
      await Promise.all([placeOrder(order), new Promise((r) => setTimeout(r, 900))])
      setCart([]); setDone(order); scrollTo({ top: 0 })
    } catch { setFail('Couldn’t send the order. Check your connection and try again.') }
    setBusy(false)
  }
  const back = () => { setDir(-1); setStep(step - 1); scrollTo({ top: 0, behavior: 'smooth' }) }
  const F = ({ k, label, ...rest }) => (
    <label className={err[k] ? 'bad' : ''}>{label}
      <input value={f[k]} onChange={set(k)} aria-invalid={!!err[k]} {...rest} />
      {typeof err[k] === 'string' && <span className="error">{err[k]}</span>}
    </label>
  )

  return (
    <section className="wrap checkout">
      <div>
        <h1>{t('checkout')}</h1>
        <ol className="steps" aria-label={t('checkout')}>
          {steps.map((s, i) => (
            <li key={i} aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : ''}>
              {i === step && <motion.span layoutId="step-pill" className="step-pill" transition={snappy} />}
              <span>{i < step ? '✓ ' : ''}{s}</span>
            </li>
          ))}
        </ol>
        <form onSubmit={next} className="editor" noValidate>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} className="step-body"
              initial={{ x: 24 * dir, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -24 * dir, opacity: 0 }} transition={{ duration: 0.3, ease }}>
              {step === 0 && <>
                {F({ k: 'name', label: t('fullName'), autoComplete: 'name' })}
                {F({ k: 'email', label: t('email'), type: 'email', autoComplete: 'email' })}
                {F({ k: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel' })}
              </>}
              {step === 1 && <>
                {F({ k: 'address', label: t('address'), autoComplete: 'street-address' })}
                <div className="two">
                  {F({ k: 'city', label: t('city'), autoComplete: 'address-level2' })}
                  {F({ k: 'postcode', label: t('postcode'), autoComplete: 'postal-code' })}
                </div>
                <label>{t('country')}
                  <select value={f.country} onChange={set('country')}>{countries.map((c) => <option key={c}>{c}</option>)}</select>
                </label>
                <label>{t('message')} (optional)
                  <textarea rows="3" value={f.notes} onChange={set('notes')} placeholder="Your design, a QR link, the text to engrave…" />
                </label>
              </>}
              {step === 2 && <>
                <p className="demo-note">Demo checkout: no money is taken and card details are never saved. The test card is already filled in.</p>
                {F({ k: 'card', label: 'Card number', inputMode: 'numeric', autoComplete: 'off' })}
                <div className="two">
                  {F({ k: 'exp', label: 'MM/YY', autoComplete: 'off' })}
                  {F({ k: 'cvc', label: 'CVC', inputMode: 'numeric', autoComplete: 'off' })}
                </div>
              </>}
            </motion.div>
          </AnimatePresence>
          {fail && <p className="error" role="alert">{fail}</p>}
          <div className="ed-actions">
            {step > 0 && <button type="button" className="btn btn-ghost" onClick={back}>{t('back')}</button>}
            <motion.button className="btn btn-grow" disabled={busy} {...press}>
              {busy ? <span className="spinner" aria-label="…" /> : step < 2 ? t('continue') : `${t('placeOrder')} · ${price(total)}`}
            </motion.button>
          </div>
        </form>
      </div>

      <aside className="summary">
        <h2>{t('basket')}</h2>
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
          <div><dt>{t('subtotal')}</dt><dd>{price(subtotal)}</dd></div>
          <div><dt>{t('shipping')}</dt><dd>{shipping ? price(shipping) : t('free')}</dd></div>
          <div className="grand"><dt>{t('total')}</dt><dd>{price(total)}</dd></div>
        </dl>
      </aside>
    </section>
  )
}

function Done({ order }) {
  const { price, t } = useStore()
  const bits = Array.from({ length: 12 }, (_, i) => i)
  const cols = ['#2453d6', '#d6461a', '#9a6a00', '#1f9d55']
  return (
    <section className="wrap done">
      <div className="done-mark">
        {bits.map((i) => {
          const a = (i / bits.length) * Math.PI * 2
          return <motion.i key={i} style={{ background: cols[i % cols.length] }} initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{ x: Math.cos(a) * 90, y: Math.sin(a) * 90, opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: 0.3, ease }} />
        })}
        <motion.svg viewBox="0 0 80 80" width="110" height="110" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}>
          <circle cx="40" cy="40" r="38" fill="#1f9d55" />
          <motion.path d="M24 41l11 11 21-23" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.25 }} />
        </motion.svg>
      </div>
      <motion.h1 initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...smooth, delay: 0.35 }}>{t('orderSent')}</motion.h1>
      <motion.p className="lede" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...smooth, delay: 0.45 }}>
        {order.id} · {price(order.total)}. Demo shop: nothing was charged.
      </motion.p>
      <motion.div className="row-gap" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...smooth, delay: 0.55 }}>
        <a className="btn" href="#/">{t('keepShopping')}</a>
        <a className="btn btn-ghost" href="#/account">{t('myOrders')}</a>
      </motion.div>
    </section>
  )
}
