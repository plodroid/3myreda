# RedaGo

A playful one-page demo shop for anything: tech, home, outdoor, bags and fashion, dressed up for **Black Friday**.
**Demo only: no real orders or payments.** Prices, "sold" counts and "claimed" bars are made-up demo data.

## Run
Double-click `index.html`. No install, no build. The only external request is Google Fonts; offline it falls back to system fonts.

Self-check: `node tests/check.js` (all 14 languages complete, every photo exists, card validation, cart and coupon maths).

## What's in it
- One shop page: auto carousel, categories, flash deals with countdown and "claimed" bars, sort chips, live search
- Product page, cart and wishlist drawers, lucky-spin coupon wheel, one-page checkout with a simulated card payment
- 14 languages (English, 中文, Bahasa Indonesia, Bahasa Melayu, 日本語, 한국어, Tiếng Việt, ไทย, हिन्दी, العربية (RTL), Español, Français, Deutsch, Português) and USD / GBP / DZD
- Motion: fly-to-cart, coin/sparkle bursts, staggered reveals, 3D card tilt, springy drawers, flip-digit countdown, view transitions. All of it switches off with "reduce motion".

Demo cards: `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined. Coupons: `BF30`, `DEMO10`, `FREESHIP`.

## Structure
```
index.html        shell, dialogs, script order
css/styles.css    tokens, layout, animation
js/data.js        CONFIG + catalog
js/i18n.js        all languages, t(), money()
js/store.js       persisted cart / wishlist / coupon, pub/sub, totals
js/payment.js     FakePaymentProvider + validators (Stripe swap notes inside)
js/ui.js          helpers, icons, cards, toasts, header, tab bar
js/fx.js          particles, fly-to-cart, reveal, countdown, carousel, wheel
js/shop.js        shop page + product page
js/cart.js        cart + wishlist
js/checkout.js    checkout + order confirmation
js/app.js         router, events, boot
```
Scripts are classic `defer` scripts rather than ES modules, because browsers block modules over `file://`.

## Add a product
Put a square photo in `assets/p/`, add a row to `products` in `js/data.js`, then add its name to `names` in every language in `js/i18n.js` (same position). `node tests/check.js` tells you what's missing.

## Image credits
- Product photos from [dotnet/eShop](https://github.com/dotnet/eShop) (MIT), [GoogleCloudPlatform/microservices-demo](https://github.com/GoogleCloudPlatform/microservices-demo) (Apache-2.0) and [bagisto/bagisto](https://github.com/bagisto/bagisto) (MIT), resized to WebP.
- 3D decorations from [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) (MIT).
- Licence texts are in `assets/licenses/`. The flannel shirt photos are the owner's.
