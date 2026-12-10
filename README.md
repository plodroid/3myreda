# Name — shop (in 3myreda)

Made-to-order shop for three machines: a garment printer (clothing), a universal mould printer (full-wrap prints on phone cases, earbud cases, mice, keycaps, joystick caps, watch cases) and a precision laser (metal, glass, stone and wood).

Live: https://plodroid.github.io/3myreda/

The site opens straight into the shop: big category tabs, search, sort, recently viewed. Products are demo products with no photos: each tile shows the product name, and the product page has every colour, fit, style, size or model and the amount.

## Sign-in (Firebase)
- Project `demosite-store-plod` (Firebase console, Authentication). Email/password and Google are on, and `plodroid.github.io` is an authorized domain.
- "Continue with Google" opens a popup straight from the click, so browsers don't block it. If a browser still blocks it, the site falls back to a full-page redirect.
- Google itself refuses sign-in inside in-app browsers (Instagram, TikTok…); the page says so there.
- Forgot password sends Firebase's reset email.
- A new domain (your own .com) must be added in Authentication → Settings → Authorized domains.

## Checkout
Demo only: details, delivery and a test card (4242 4242 4242 4242, already filled). Nothing is charged, nothing is sent, card details are never saved. Orders show under Account → My orders on that browser.

## Build
Source is in `app/`. The build is written to the repo root (`index.html` + `build/`) so GitHub Pages serves it from `main`. After any change:

```bash
npm install
npm run build
node tests/check.mjs
```
then commit everything.

## Owner panel
`#/owner`, PIN `0000`. Edit products, colours, options (one per line, `Size: S, M, L`; brand lists as `Model: Apple / iPhone 16, Samsung / Galaxy S25`), stock and prices. Edits are saved in that browser; download a backup and paste it into `app/src/data.js` to publish them.
