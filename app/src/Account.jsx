import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { myOrders } from './cloud.js'
import { useStore } from './store.jsx'
import { emailSignIn, emailSignUp, friendly, googleSignIn, inAppBrowser, logOut, resetPassword } from './firebase.js'
import { press, snappy as spring } from './App.jsx'

const G = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
)

export default function Account() {
  const { user, price, t } = useStore()
  const [mine, setMine] = useState(null)
  useEffect(() => { if (user) myOrders(user.uid).then(setMine).catch(() => setMine([])) }, [user])
  if (user === undefined) return <section className="wrap account"><span className="spinner dark" aria-label="Loading" /></section>
  if (!user) return <SignIn />
  return (
    <section className="wrap account">
      <motion.div className="profile" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
        {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span className="initial big">{(user.displayName || user.email)[0].toUpperCase()}</span>}
        <div>
          <h1>{user.displayName ? `Hi, ${user.displayName.split(' ')[0]}` : 'Your account'}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <button className="btn btn-ghost" onClick={logOut}>{t('signOut')}</button>
      </motion.div>
      <h2 className="sec-title">{t('myOrders')}</h2>
      {mine === null ? <span className="spinner dark" /> : mine.length === 0 ? <p className="lede"><a className="link" href="#/">{t('startShopping')}</a></p> : (
        <ul className="orders">
          {mine.map((o, i) => (
            <motion.li key={o.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { ...spring, delay: i * 0.06 } }}>
              <div><strong>{o.id}</strong><span className="muted small">{new Date(o.date).toLocaleDateString()} · {o.items.reduce((n, x) => n + x.qty, 0)} ×</span></div>
              <span className="muted small">{o.items.map((x) => `${x.qty} × ${x.name}`).join(', ')}</span>
              <strong>{price(o.total)}</strong>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function SignIn({ noGoogle }) {
  const { t } = useStore()
  const [mode, setMode] = useState('in') // in | up | forgot
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const wrap = (fn) => async (e) => {
    e?.preventDefault(); setMsg(null); setBusy(true)
    try { await fn() } catch (er) { if (er.code !== 'auth/popup-closed-by-user' && er.code !== 'auth/cancelled-popup-request') setMsg({ bad: true, text: friendly(er) }) }
    setBusy(false)
  }
  const submit = wrap(async () => {
    if (mode === 'in') await emailSignIn(email, pw)
    if (mode === 'up') await emailSignUp(name, email, pw)
    if (mode === 'forgot') { await resetPassword(email); setMsg({ text: `If ${email} has an account, a reset link is on its way. Check your inbox and spam.` }) }
  })
  // Google popup: started synchronously inside the click so no browser blocks it.
  const google = () => {
    setMsg(null)
    googleSignIn().catch((er) => { if (er.code !== 'auth/popup-closed-by-user' && er.code !== 'auth/cancelled-popup-request') setMsg({ bad: true, text: friendly(er) }) })
  }
  const title = { in: t('signIn'), up: t('createAccount'), forgot: t('forgot') }[mode]

  return (
    <section className="wrap auth">
      <motion.div className="auth-card" layout transition={spring}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1 key={mode} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={spring}>{title}</motion.h1>
        </AnimatePresence>
        {mode !== 'forgot' && (
          <div className="tabs auth-tabs" role="tablist">
            {[['in', t('signIn')], ['up', t('createAccount')]].map(([m, l]) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setMsg(null) }}>
                {mode === m && <motion.span layoutId="auth-pill" className="tab-pill" transition={spring} />}
                <span>{l}</span>
              </button>
            ))}
          </div>
        )}

        {mode !== 'forgot' && !noGoogle && (
          <>
            <motion.button className="google" onClick={google} {...press}><G /> {t('google')}</motion.button>
            {inAppBrowser() && <p className="muted small">Google sign-in doesn’t work inside Instagram, TikTok or Facebook. Open this page in Chrome or Safari, or use email below.</p>}
            <div className="or"><span>{t('email')}</span></div>
          </>
        )}

        <form onSubmit={submit} className="editor">
          <AnimatePresence initial={false}>
            {mode === 'up' && (
              <motion.label key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} style={{ overflow: 'hidden' }}>
                {t('fullName')}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </motion.label>
            )}
          </AnimatePresence>
          <label>{t('email')}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
          <AnimatePresence initial={false}>
            {mode !== 'forgot' && (
              <motion.label key="pw" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} style={{ overflow: 'hidden' }}>
                {t('password')}<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} minLength={6} required />
                {mode === 'up' && <span className="muted small">At least 6 characters.</span>}
              </motion.label>
            )}
          </AnimatePresence>
          {mode === 'in' && <button type="button" className="link small left" onClick={() => { setMode('forgot'); setMsg(null) }}>{t('forgot')}</button>}
          <AnimatePresence>
            {msg && <motion.p key={msg.text} className={msg.bad ? 'error' : 'ok'} role={msg.bad ? 'alert' : 'status'} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, x: msg.bad ? [0, -6, 6, -3, 3, 0] : 0 }} exit={{ opacity: 0 }}>{msg.text}</motion.p>}
          </AnimatePresence>
          <motion.button className="btn btn-full" disabled={busy} {...press}>
            {busy ? <span className="spinner" aria-label="Working" /> : { in: t('signIn'), up: t('createAccount'), forgot: 'Send reset link' }[mode]}
          </motion.button>
          {mode === 'forgot' && <button type="button" className="link small" onClick={() => { setMode('in'); setMsg(null) }}>← {t('back')}</button>}
        </form>
      </motion.div>
    </section>
  )
}
