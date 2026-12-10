import { createContext, useContext, useEffect, useState } from 'react'
import { defaultProducts, defaultSettings } from './data.js'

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

// ponytail: shop data is per-browser (localStorage). Owner edits show to everyone only once
// products.json is exported into src/data.js or a backend (Firebase/Supabase) is added.
export function StoreProvider({ children }) {
  const [products, setProducts] = usePersisted('ns2.products', defaultProducts)
  const [settings, setSettings] = usePersisted('ns2.settings', defaultSettings)
  const [cart, setCart] = usePersisted('ns2.cart', [])
  const [currency, setCurrency] = usePersisted('ns.currency', 'EUR')
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const s = { ...defaultSettings, ...settings, rates: { ...defaultSettings.rates, ...settings.rates } }

  const price = (eur) => {
    const v = eur * (s.rates[currency] || 1)
    return new Intl.NumberFormat(currency === 'GBP' ? 'en-GB' : currency === 'USD' ? 'en-US' : 'en-IE',
      { style: 'currency', currency, minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v)
  }

  const addToCart = (item) => {
    setCart((c) => {
      const key = [item.id, item.c, JSON.stringify(item.options), item.text].join('|')
      const hit = c.find((l) => l.key === key)
      return hit ? c.map((l) => (l.key === key ? { ...l, qty: l.qty + item.qty } : l)) : [...c, { ...item, key }]
    })
    setToast(item.name)
    setTimeout(() => setToast(null), 2200)
  }
  const setQty = (key, qty) => setCart((c) => (qty < 1 ? c.filter((l) => l.key !== key) : c.map((l) => (l.key === key ? { ...l, qty } : l))))

  const unit = (p) => (p.salePriceEUR ?? p.priceEUR)
  const subtotal = cart.reduce((t, l) => {
    const p = products.find((x) => x.id === l.id)
    return t + (p ? unit(p) * l.qty : 0)
  }, 0)
  const shipping = cart.length === 0 || subtotal >= s.freeShippingOverEUR ? 0 : s.shippingEUR

  return (
    <Ctx.Provider value={{
      products, setProducts, settings: s, setSettings, cart, setCart, addToCart, setQty,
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
    const on = () => { setR(get()); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r.split('/').filter(Boolean)
}
