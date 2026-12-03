# DemoSite

A demo online store: tech, home, fashion and outdoor gear, with a Black Friday section, an owner editor and a built-in shop assistant.
**Demo only: no real orders, payments or emails.** Ratings, review counts and sale prices are demo data.

## Run
Double-click `index.html`. No install, no build.
Self-check: `node tests/check.js` (14 languages complete, every photo exists, cart/coupon maths, card validation).

## What's in it
- **Shop**: home with Black Friday deals (selected items only), categories, sorting, search with live suggestions (arrow keys, `/` to focus), product pages with photo galleries, sizes, stock, related items
- **Cart & checkout**: wishlist, coupons (`DEMO10`, `BF20`, `FREESHIP`), standard/express delivery, simulated card payment (`4242 4242 4242 4242` works, `4000 0000 0000 0002` is declined), order confirmation, stock goes down after an order
- **Account (fake)**: "Welcome back" sign in, create account, "Continue with Google". Any email/password works; nothing is sent or stored online, passwords are never kept
- **Assistant**: bottom-right chat. No AI API and no limits: it matches keywords in all 14 languages, searches the catalog, understands "under 20" in your currency, can add things to your cart, and always suggests what to ask next
- **Studio** (button next to the logo): create, edit, duplicate, hide and delete products, upload photos (resized in the browser), reorder them, set sale prices and sizes, undo a delete, export/import JSON, reset the demo catalog. Open to anyone on purpose (it's a demo). Changes go live in the shop straight away, in every open tab
- 14 languages with flags (English, 中文, Indonesia, Melayu, 日本語, 한국어, Tiếng Việt, ไทย, हिन्दी, العربية RTL, Español, Français, Deutsch, Português) and USD / GBP / DZD
- Subtle motion only: fade-up reveals, fly-to-cart, sliding drawers. Re-renders patch the page in place (`morph()` in `js/ui.js`), so changing a quantity never restarts other animations. Everything respects "reduce motion"

## Sync across devices (Firebase)
Studio edits are saved in the browser. To share them with every visitor, the catalog also syncs to Firestore project `demosite-store-plod` (set in `CONFIG.cloud`, `js/data.js`) over plain REST, no SDK. One-time setup in the Firebase console:
1. Firestore Database → Create database → Standard edition, location `eur3`, start in production mode.
2. Rules tab → paste and Publish:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{id} {
      allow read: if true;
      allow write: if request.resource == null || request.resource.data.json.size() < 900000;
    }
  }
}
```
The first visit after that uploads the demo catalog. The Studio badge shows "Synced to the cloud" when it works. Anyone can edit (as asked for the demo); lock writes down before using this for anything real.

## Structure
```
index.html        shell, dialogs, script order
css/styles.css    tokens, layout, motion
js/data.js        CONFIG + seed catalog (prices in USD, English descriptions)
js/i18n.js        14 languages: UI strings, product + category names
js/icons.js       SVG icons, flags, logo
js/store.js       Catalog (local + Firestore REST) and cart/wishlist/account state
js/payment.js     FakePaymentProvider + validators (Stripe swap notes inside)
js/ui.js          helpers, morph(), cards, header, menus, toasts
js/shop.js        shop, search suggestions, product page
js/cart.js        cart + wishlist drawers
js/checkout.js    checkout + confirmation
js/account.js     fake sign-in + order history
js/chat.js        offline assistant
js/studio.js      owner editor
js/app.js         router, events, boot
```
Classic `defer` scripts rather than ES modules, because browsers block modules over `file://`.

## Image credits
- Apparel (3 shots each): Magento 2 sample data (Luma), Open Software License 3.0.
- Tech, home and outdoor: Unsplash photos from the Vendure demo data (Unsplash License). Single-photo products also show a zoomed detail crop of the same photo.
- Mug, sunglasses, watch, jar, loafers, mills, candle holder, hair dryer: GoogleCloudPlatform/microservices-demo, Apache-2.0.
- The flannel shirt photos are the owner's. Licence texts are in `assets/licenses/`.
