// Shared shop data in Firestore (free Spark plan) + owner alerts through ntfy.sh (free, no account).
import { getFirestore, doc, onSnapshot, setDoc, deleteDoc, addDoc, collection, query, where, getDocs, orderBy, limit, updateDoc } from 'firebase/firestore'
import { auth } from './firebase.js'
import { getApp } from 'firebase/app'
import { NTFY_TOPIC, SITE_URL } from './data.js'

export const db = getFirestore(getApp())
const shopDoc = doc(db, 'config', 'shop')

// ---- catalogue: config/shop holds { settings, categories, products } (no images);
// products/{id} holds { image } so big pictures don't bloat the main document.
export const listenShop = (cb) => onSnapshot(shopDoc, (s) => cb(s.exists() ? s.data() : null), () => cb(null))
export const listenImages = (cb) => onSnapshot(collection(db, 'products'), (s) => {
  const m = {}; s.forEach((d) => { if (d.data().image) m[d.id] = d.data().image }); cb(m)
}, () => cb({}))
export const saveShop = (data) => setDoc(shopDoc, { ...data, updated: Date.now() })
export const saveImage = (id, image) => (image ? setDoc(doc(db, 'products', id), { image }) : deleteDoc(doc(db, 'products', id)))

// ---- things customers send
export async function placeOrder(order) {
  await setDoc(doc(db, 'orders', order.id), order)
  notify({ title: `New order ${order.id}`, message: `${order.items.reduce((n, x) => n + x.qty, 0)} items · €${order.total.toFixed(2)} · ${order.country}`, tags: 'shopping_cart', priority: 4 })
}
export async function sendMessage(m) {
  await addDoc(collection(db, 'messages'), { ...m, date: new Date().toISOString(), done: false })
  notify({ title: 'New message', message: 'Someone sent a message from the website. Open the owner app to read it.', tags: 'speech_balloon', priority: 4 })
}
export async function addReview(r) {
  await addDoc(collection(db, 'reviews'), { ...r, uid: auth.currentUser.uid, date: new Date().toISOString() })
  notify({ title: `New review ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}`, message: `On ${r.productName}`, tags: 'star', priority: 3 })
}
export const listenReviews = (productId, cb) =>
  onSnapshot(query(collection(db, 'reviews'), where('productId', '==', productId)), (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.date.localeCompare(a.date))), () => cb([]))
export async function myOrders(uid) {
  const s = await getDocs(query(collection(db, 'orders'), where('uid', '==', uid)))
  return s.docs.map((d) => d.data()).sort((a, b) => b.date.localeCompare(a.date))
}

// ---- owner inbox
const list = (name, cb) => onSnapshot(query(collection(db, name), orderBy('date', 'desc'), limit(100)),
  (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([]))
export const listenInbox = (cb) => {
  const state = { orders: [], messages: [], reviews: [] }
  const offs = ['orders', 'messages', 'reviews'].map((n) => list(n, (rows) => { state[n] = rows; cb({ ...state }) }))
  return () => offs.forEach((f) => f())
}
export const markDone = (col, id, done) => updateDoc(doc(db, col, id), { done })
export const removeItem = (col, id) => deleteDoc(doc(db, col, id))

// ntfy: JSON publish to the root URL with a plain-text body, so the browser sends it without a CORS preflight.
// Only short, non-personal text goes in the push; details stay in Firestore for the owner app.
export function notify({ title, message, tags, priority = 3 }) {
  return fetch('https://ntfy.sh/', {
    method: 'POST',
    body: JSON.stringify({ topic: NTFY_TOPIC, title, message, tags: tags ? [tags] : [], priority, icon: SITE_URL + 'icon-192.png', click: SITE_URL + '#/owner' }),
  }).catch(() => {})
}
