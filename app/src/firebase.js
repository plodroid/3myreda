import { initializeApp } from 'firebase/app'
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
  updateProfile, onAuthStateChanged, signOut, browserLocalPersistence, setPersistence,
} from 'firebase/auth'

// Public web config (safe to ship). Firebase project: demosite-store-plod.
const app = initializeApp({
  apiKey: 'AIzaSyA-qu8dKSgtiJdl8xkQSmfT5i5fXOE2R88',
  authDomain: 'demosite-store-plod.firebaseapp.com',
  projectId: 'demosite-store-plod',
  storageBucket: 'demosite-store-plod.firebasestorage.app',
  messagingSenderId: '1044105344391',
  appId: '1:1044105344391:web:63518e2f53544a72d50f22',
})

export const auth = getAuth(app)
setPersistence(auth, browserLocalPersistence).catch(() => {})
getRedirectResult(auth).catch(() => {}) // finishes a redirect sign-in if one was used

const google = new GoogleAuthProvider()
google.setCustomParameters({ prompt: 'select_account' })

export const onUser = (cb) => onAuthStateChanged(auth, cb)
export const logOut = () => signOut(auth)

// In-app browsers (Instagram, TikTok, Facebook…) are blocked by Google sign-in itself.
export const inAppBrowser = () => /FBAN|FBAV|Instagram|Line\/|TikTok|Snapchat|; wv\)/i.test(navigator.userAgent)

// Call this straight from the click handler, with nothing awaited before it,
// so the browser counts the popup as user-initiated and never blocks it.
// If a browser still blocks it, fall back to a full-page redirect.
export function googleSignIn() {
  return signInWithPopup(auth, google).catch((e) => {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return signInWithRedirect(auth, google)
    throw e
  })
}

export const emailSignIn = (email, pw) => signInWithEmailAndPassword(auth, email.trim(), pw)
export async function emailSignUp(name, email, pw) {
  const r = await createUserWithEmailAndPassword(auth, email.trim(), pw)
  if (name.trim()) await updateProfile(r.user, { displayName: name.trim() })
  return r
}
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())

export function friendly(e) {
  return ({
    'auth/invalid-email': 'That email address doesn’t look right.',
    'auth/missing-email': 'Type your email first.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'No account with that email. Create one instead.',
    'auth/email-already-in-use': 'There’s already an account with that email. Sign in instead.',
    'auth/weak-password': 'Use at least 6 characters for the password.',
    'auth/too-many-requests': 'Too many tries. Wait a minute and try again.',
    'auth/network-request-failed': 'No connection. Check your internet and try again.',
    'auth/unauthorized-domain': 'This website isn’t allowed to sign in yet (Firebase authorized domains).',
  })[e?.code] || 'Something went wrong. Try again.'
}
