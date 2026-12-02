'use strict';
/* ============================================================
   PAYMENT — fake provider with a Stripe-shaped interface
   ============================================================ */
const DECLINE_CARD = '4000000000000002';
const DEMO_CARD = { card: '4242 4242 4242 4242', expiry: '12/34', cvc: '123', cardName: 'Reda Demo' };

class FakePaymentProvider {
  constructor(delay = 1500) { this.delay = delay; }

  /* ── REAL STRIPE GOES HERE ──────────────────────────────────
     createPaymentIntent: POST the cart (ids + quantities, never prices) to YOUR server,
       which computes the amount and calls stripe.paymentIntents.create(); return client_secret.
     Replace the card inputs with the Payment Element:
       const elements = stripe.elements({ clientSecret }); elements.create('payment').mount('#payment');
     confirmPayment: await stripe.confirmPayment({ elements, redirect: 'if_required' })
     Raw card numbers must never touch your own code or server in production.
     ─────────────────────────────────────────────────────────── */
  async createPaymentIntent(order) {
    return { id: `pi_demo_${Date.now().toString(36)}`, amount: Math.round(order.total * 100), currency: CONFIG.currency };
  }

  async confirmPayment(intent, cardDetails) {
    await new Promise((r) => setTimeout(r, this.delay));
    const declined = cardDetails.card.replace(/\D/g, '') === DECLINE_CARD;
    return declined ? { status: 'declined', error: 'error.declined' } : { status: 'succeeded', id: intent.id };
  }
}

/* ============================================================
   FORMATTING & VALIDATION (pure functions, covered by tests/)
   ============================================================ */
const digits = (s) => String(s).replace(/\D/g, '');
const formatCard = (s) => digits(s).slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ');
const formatExpiry = (s) => {
  let d = digits(s).slice(0, 4);
  if (d.length === 1 && d > '1') d = `0${d}`;
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
function luhn(s) {
  const d = digits(s);
  if (d.length < 13 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}
/** Card is valid through the last day of its expiry month. */
function futureExpiry(s, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(s);
  if (!m || +m[1] < 1 || +m[1] > 12) return false;
  return new Date(2000 + +m[2], +m[1], 1) > now;
}
/** Returns an i18n error key, or '' when the value is fine. */
function validateField(name, value) {
  const v = String(value ?? '').trim();
  if (name === 'phone') return v && !/^\+?[\d\s().-]{6,20}$/.test(v) ? 'error.phone' : '';
  if (!v) return 'error.required';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'error.email';
  if (name === 'zip' && !/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(v)) return 'error.zip';
  if (name === 'card' && !luhn(v)) return 'error.card';
  if (name === 'expiry' && !futureExpiry(v)) return 'error.expiry';
  if (name === 'cvc' && !/^\d{3,4}$/.test(v)) return 'error.cvc';
  return '';
}
