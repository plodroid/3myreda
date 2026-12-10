import { createContext, useContext, useEffect, useState } from 'react'
import { defaultProducts, defaultSettings } from './data.js'
import { onUser } from './firebase.js'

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

// ponytail: shop data is per-browser (localStorage). Owner edits show to everyone only once
// they are pasted into data.js or synced through Firestore.
export function StoreProvider({ children }) {
  const [products, setProducts] = usePersisted('ns3.products', defaultProducts)
  const [settings, setSettings] = usePersisted('ns3.settings', defaultSettings)
  const [cart, setCart] = usePersisted('ns3.cart', [])
  const [recent, setRecent] = usePersisted('ns3.recent', [])
  const [orders, setOrders] = usePersisted('ns3.orders', [])
  const [currency, setCurrency] = usePersisted('ns.currency', 'EUR')
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => onUser((u) => setUser(u || null)), [])

  const s = { ...defaultSettings, ...settings, rates: { ...defaultSettings.rates, ...settings.rates } }

  const price = (eur) => {
    const v = eur * (s.rates[currency] || 1)
    return new Intl.NumberFormat(currency === 'GBP' ? 'en-GB' : currency === 'USD' ? 'en-US' : 'en-IE',
      { style: 'currency', currency, minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v)
  }

  const addToCart = (item) => {
    setCart((c) => {
      const key = [item.id, item.c, JSON.stringify(item.options)].join('|')
      const hit = c.find((l) => l.key === key)
      return hit ? c.map((l) => (l.key === key ? { ...l, qty: l.qty + item.qty } : l)) : [...c, { ...item, key }]
    })
    setToast({ name: item.name, n: Date.now() })
    setTimeout(() => setToast((t) => (t && Date.now() - t.n > 2000 ? null : t)), 2300)
  }
  const setQty = (key, qty) => setCart((c) => (qty < 1 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty } : l))))
  const viewed = (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 10))

  const unit = (p) => (p.salePriceEUR ?? p.priceEUR)
  const lines = cart.map((l) => ({ ...l, p: products.find((p) => p.id === l.id) })).filter((l) => l.p)
  const subtotal = lines.reduce((t, l) => t + unit(l.p) * l.qty, 0)
  const shipping = lines.length === 0 || subtotal >= s.freeShippingOverEUR ? 0 : s.shippingEUR

  return (
    <Ctx.Provider value={{
      products, setProducts, settings: s, setSettings, cart, setCart, lines, addToCart, setQty,
      recent, viewed, orders, setOrders, user, query, setQuery,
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
    const on = () => { const n = get(); setR((old) => { if (page(old) !== page(n)) window.scrollTo({ top: 0 }); return n }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r.split('/').filter(Boolean)
}
