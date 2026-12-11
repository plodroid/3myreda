import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { categories as defaultCategories, defaultProducts, defaultSettings } from './data.js'
import { onUser } from './firebase.js'
import { listenImages, listenShop } from './cloud.js'
import { LANGS, guessLang, translator } from './i18n.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback } catch { return fallback }
}
function usePersisted(key, fallback) {
  const [v, setV] = useState(() => load(key, fallback))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  return [v, setV]
}

export const symbols = { EUR: '€', USD: '$', GBP: '£' }
export const go = (path) => { location.hash = '#/' + path }

export function StoreProvider({ children }) {
  const [shop, setShop] = useState(null) // shared catalogue from Firestore, null = use defaults
  const [images, setImages] = useState({})
  const [cart, setCart] = usePersisted('ns3.cart', [])
  const [recent, setRecent] = usePersisted('ns3.recent', [])
  const [currency, setCurrency] = usePersisted('ns.currency', 'EUR')
  const [lang, setLang] = usePersisted('ns.lang', guessLang())
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => onUser((u) => setUser(u || null)), [])
  useEffect(() => listenShop(setShop), [])
  useEffect(() => listenImages(setImages), [])
  useEffect(() => {
    const l = LANGS[lang] ? lang : 'en'
    document.documentElement.lang = l
    document.documentElement.dir = LANGS[l][2] ? 'rtl' : 'ltr'
  }, [lang])

  const t = useMemo(() => translator(lang), [lang])
  const products = useMemo(() => (shop?.products || defaultProducts).map((p) => ({ ...p, image: images[p.id] || '' })), [shop, images])
  const categories = shop?.categories || defaultCategories
  const s = { ...defaultSettings, ...(shop?.settings || {}), rates: { ...defaultSettings.rates, ...(shop?.settings?.rates || {}) } }
  // category names are translated unless the owner renamed them
  const catName = (c) => { const d = defaultCategories.find((x) => x.id === c.id); return d && d.name === c.name ? t(c.id) : c.name }

  const price = (eur) => {
    const v = eur * (s.rates[currency] || 1)
    return new Intl.NumberFormat(lang === 'en' ? (currency === 'GBP' ? 'en-GB' : currency === 'USD' ? 'en-US' : 'en-IE') : lang,
      { style: 'currency', currency, minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v)
  }

  const addToCart = (item) => {
    setCart((c) => {
      const key = [item.id, item.c, JSON.stringify(item.options)].join('|')
      const hit = c.find((l) => l.key === key)
      return hit ? c.map((l) => (l.key === key ? { ...l, qty: l.qty + item.qty } : l)) : [...c, { ...item, key }]
    })
    setToast({ name: item.name, n: Date.now() })
    setTimeout(() => setToast((x) => (x && Date.now() - x.n > 2000 ? null : x)), 2300)
  }
  const setQty = (key, qty) => setCart((c) => (qty < 1 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty } : l))))
  const viewed = (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 10))

  const unit = (p) => (p.salePriceEUR ?? p.priceEUR)
  const lines = cart.map((l) => ({ ...l, p: products.find((p) => p.id === l.id) })).filter((l) => l.p)
  const subtotal = lines.reduce((sum, l) => sum + unit(l.p) * l.qty, 0)
  const shipping = lines.length === 0 || subtotal >= s.freeShippingOverEUR ? 0 : s.shippingEUR

  return (
    <Ctx.Provider value={{
      shop, products, categories, catName, settings: s, cart, setCart, lines, addToCart, setQty,
      recent, viewed, user, query, setQuery, lang, setLang, t,
      currency, setCurrency, price, unit, subtotal, shipping, cartOpen, setCartOpen, toast,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export function useRoute() {
  const get = () => (location.hash.replace(/^#/, '') || '/').split('?')[0]
  const [r, setR] = useState(get)
  useEffect(() => {
    const page = (p) => { const x = p.split('/')[1] || ''; return x === 'c' ? '' : x + (x === 'p' ? p.split('/')[2] : '') }
    const on = () => { const n = get(); setR((old) => { if (page(old) !== page(n)) (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo({ top: 0 })); return n }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r.split('/').filter(Boolean)
}
