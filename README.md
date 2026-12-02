# Maison Réda

A small, quiet store: one statement flannel and a shelf of objects for slow mornings.
**Front-end design demo — no real orders or payments are processed.**

## Run
Double-click `index.html`. No install, no build. (The only external request is Google Fonts; offline it falls back to system fonts.)

Tests: `node tests/check.js` (translations complete, assets exist, card validation, cart maths).

## Structure
```
index.html          shell + dialogs
css/styles.css      tokens, layout, motion
js/data.js          CONFIG + catalog (all languages per product)
js/i18n.js          UI strings, loc(), t(), tn(), money(), date()
js/store.js         persisted cart/wishlist, pub/sub, totals
js/payment.js       FakePaymentProvider + validators
js/ui.js            icons, media/placeholder, cards, toasts, header/footer
js/views.js         home, shop, filters, product page
js/cart.js          cart, wishlist, search
js/checkout.js      4-step checkout + confirmation
js/app.js           hash router, events, boot
assets/             product photos
tests/check.js      self-check
```

Scripts are classic `defer` scripts rather than ES modules, because browsers block modules over `file://`.

## Add a product
1. Save three photos: `assets/<slug>_front_on_person_showcase.jpg`, `..._back_on_person_showcase.jpg`, `..._detail_showcase.jpg`.
2. Copy an entry in `js/data.js`, give it a unique `id` and `slug`, fill every `L(en, es, fr, de)` field.
3. Use `colors: [color('charcoal', shots('<slug>'))]`. Objects without photos use `color('oat')` and get the CSS placeholder.
4. New category or colour: add it to `CATEGORIES` / `COLORS`.

## Add a language
1. Add `xx: 'xx-XX'` to `CONFIG.languages`.
2. In `js/i18n.js` add `'xx'` to `COLS` and one string to every row.
3. In `js/data.js` extend `L()` with a fifth argument and add it to each call. Missing content falls back to English.
   Open with `?dev` before the `#` to mark fallbacks with `◦`.

CSS uses logical properties in most places, so an RTL language needs little extra work (the price slider stays left-to-right).

## Swap in real Stripe
Needs a server. See the comment block in `js/payment.js`: create the PaymentIntent server-side from product ids and quantities
(never trust client prices), replace the card fields in `js/checkout.js` with the Payment Element, and call `stripe.confirmPayment`.

## Assumptions
- Prices, stock, ratings, material and care text are invented demo data.
- Currency is USD (`CONFIG.currency`; changing it does not convert prices).
- The detail photo shows chest pockets and no cross motifs, so it may be a different garment from the front/back shots.
- Make sure you have the rights to the product photos before publishing the site.
