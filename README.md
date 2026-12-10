# Name — shop (in 3myreda)

Made-to-order shop for three machines: a garment printer (clothing), a universal mould printer (full-wrap prints on phone cases, earbud cases, mice, keycaps, joystick caps, watch cases) and a precision laser (metal, glass, stone and wood).

- **Website:** https://plodroid.github.io/3myreda/
- **Owner Android app:** https://github.com/plodroid/3myreda/releases/tag/owner-app (download `shop-owner.apk`)

## What's where
| | |
| --- | --- |
| `app/src/data.js` | Starting products, categories, settings, **OWNER_EMAILS**, ntfy topic |
| `app/src/i18n.js` | Shop text in 42 languages |
| `app/src/cloud.js` | Firestore (catalogue, orders, messages, reviews) and ntfy notifications |
| `app/src/Owner.jsx` | Owner tools, used by both `#/owner` and the Android app |
| `owner-app/` | Capacitor wrapper for the Android app; built by `.github/workflows/owner-apk.yml` |
| `firestore.rules` | Copy of the security rules published in the Firebase console |

## Firebase (project `demosite-store-plod`)
- **Authentication:** email/password and Google. `plodroid.github.io` is an authorized domain. Add the shop's own domain there if it gets one.
- **Firestore** (Europe, `eur3`):
  - `config/shop` holds categories, settings and products.
  - `products/{id}` holds each product photo.
  - `orders`, `messages` and `reviews` are what customers send.

## Locking the owner tools to one person
For now any signed-in account can open the owner tools, and any signed-in account can read orders and messages. To lock both to the owner:
1. In `app/src/data.js`, set `OWNER_EMAILS = ['his@email.com']`, run `npm run build` and commit. Signed in with that email, the site then shows an "Edit shop" button.
2. In the Firebase console, go to Firestore → Rules and change `function owners() { return []; }` to `return ['his@email.com'];`, then publish.

## Push notifications (free)
These use [ntfy](https://ntfy.sh): no account and no cost. The owner installs the ntfy app and subscribes to the topic in `data.js` (the owner app has a button for it). New orders, messages and reviews send a short notification with the shop icon. The details stay in the owner app's inbox.

## Build
```bash
npm install
npm run build          # website: writes index.html + build/ at the repo root (GitHub Pages serves main)
node tests/check.mjs   # translations complete, options parser
```
Pushing to `main` also rebuilds the Android app and updates the `owner-app` release.

## Checkout
This is a demo: no money is taken. The test card `4242 4242 4242 4242` is pre-filled and is the only card it accepts. Orders still reach the owner's inbox.
