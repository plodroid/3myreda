# Name — shop (in 3myreda)

Made-to-order shop for three machines: garment printer (clothing), UV printer (printed items), precision laser (engraved items).
Prices are set in **EUR**. The currency button shows EUR; tap it to switch to USD or GBP at the owner's rates.

Live: https://plodroid.github.io/3myreda/

## How it's built
- Source: `app/` (Vite + React, Motion, GSAP ScrollTrigger)
- Photos: `photos/` (one photo per colour)
- The build is written to the repo root (`index.html` + `build/`), so GitHub Pages serves it straight from `main`. **Run `npm run build` and commit the result after every change.**

```bash
npm install
npm run build    # writes index.html + build/ at the root
npx vite preview --outDir ..   # or any static server in the repo root
```

## Pages
- `#/` home: live "try your words" preview on real product photos, three machines scroll scene, categories, popular products
- `#/shop`, `#/shop/clothing|printed|engraved`
- `#/p/<id>` product: colour photos, any number of options (size, model, finish, ...), text preview on the photo
- `#/owner` owner panel (PIN `0000`): products, colours with photos, options, stock, sale prices, settings, backup

## Limits before launch
- Owner edits are saved in the owner's browser only. Paste a backup into `app/src/data.js`, or add Firebase so edits go live.
- The PIN is not real security.
- No payments yet: "Send order" emails the basket to the shop.
- Photos are licensed sample photos (Magento sample data, OSL 3.0, see `assets/licenses/`; Unsplash). Swap in the shop's own photos.
- Phone case, earpods case, pendant and light sign are drawings until real photos are uploaded.
