'use strict';
/* ============================================================
   CONFIG — store settings
   ============================================================ */
const CONFIG = {
  storeName: 'DemoSite',
  // Display currencies. Demo rates: £1 ≈ $1.31 ≈ 300 DZD
  currencies: { USD: { rate: 1, flag: 'us' }, GBP: { rate: 1 / 1.31, flag: 'gb' }, DZD: { rate: 300 / 1.31, flag: 'dz' } },
  defaultCurrency: 'USD',
  defaultLang: 'en',
  freeShippingThreshold: 60, // USD
  shipping: { standard: 5, express: 12 },
  promoCodes: { BF20: { percent: 20 }, DEMO10: { percent: 10 }, FREESHIP: { freeShipping: true } },
  storageKey: 'demosite:v1',
  catalogKey: 'demosite:catalog:v1',
  orderPrefix: 'DS',
  // Shared catalog for the Studio editor (Firestore REST, no SDK). Leave projectId empty to keep edits in this browser only.
  cloud: { projectId: 'demosite-store-plod', collection: 'products' },
};

const CATS = ['fashion', 'tech', 'home', 'outdoor'];
const APPAREL = ['XS', 'S', 'M', 'L', 'XL'];
const SHOES = ['40', '41', '42', '43', '44'];

/* ============================================================
   SEED CATALOG — prices in USD. `was` = compare-at price (on sale).
   Names live in i18n.js by id; descriptions are English.
   ============================================================ */
const shots = (id, n = 1) => Array.from({ length: n }, (_, i) => `assets/p/${id}${i ? `-${i + 1}` : ''}.webp`);
const flannel = ['front_on_person', 'back_on_person', 'detail'].map((k) => `assets/cross-flannel_${k}_showcase.jpg`);
const SEED = [
  // id, category, price, was, rating, reviews, images, sizes, stock, description
  ['cross-flannel', 'fashion', 34.9, 49, 4.8, 214, flannel, APPAREL, 18, 'Soft brushed-cotton flannel in a black and grey check, finished with a rhinestone cross on the back. Relaxed fit, button front, two chest pockets.'],
  ['hoodie', 'fashion', 39, null, 4.7, 186, shots('hoodie', 3), APPAREL, 25, 'A heavyweight pullover hoodie with a lined hood and kangaroo pocket. Cotton-rich fleece that keeps its shape wash after wash.'],
  ['puffer', 'fashion', 89, 129, 4.8, 97, shots('puffer', 3), APPAREL, 12, 'Lightweight quilted jacket with synthetic insulation, a contrast zip and an insulated hood. Packs down small for travel.'],
  ['track-jacket', 'fashion', 54, null, 4.6, 63, shots('track-jacket', 3), APPAREL, 20, 'Classic full-zip track jacket in smooth tricot with contrast piping, a stand collar and zipped side pockets.'],
  ['half-zip', 'fashion', 42, null, 4.7, 121, shots('half-zip', 3), APPAREL, 22, 'Breathable running top with a half zip, thumbholes and a ruched front. Quick-drying fabric for warm-ups and cool mornings.'],
  ['training-hoodie', 'fashion', 48, 64, 4.8, 88, shots('training-hoodie', 3), APPAREL, 16, 'Slim training hoodie in a stretchy, moisture-wicking knit. Flatlock seams so nothing rubs during a workout.'],
  ['zip-hoodie', 'fashion', 58, null, 4.5, 41, shots('zip-hoodie', 3), APPAREL, 14, 'Colour-block zip hoodie in two tones of grey and black, with a soft brushed inside and ribbed cuffs.'],
  ['loafers', 'fashion', 69, null, 4.4, 52, shots('loafers', 2), SHOES, 10, 'Unlined suede loafers with tassel detail and a flexible rubber sole. Smart enough for the office, easy enough for the weekend.'],
  ['sunglasses', 'fashion', 24, null, 4.6, 310, shots('sunglasses', 2), null, 40, 'Metal aviator frame with UV400 smoke lenses and adjustable nose pads. Comes with a soft pouch.'],
  ['gold-watch', 'fashion', 79, 99, 4.3, 77, shots('gold-watch', 2), null, 15, 'Minimal quartz watch with a champagne dial and a fine gold-tone mesh strap that adjusts without tools.'],
  ['daypack', 'fashion', 45, null, 4.7, 158, shots('backpack', 2), null, 30, 'Everyday backpack with a padded laptop sleeve (up to 15"), water-resistant base and a hidden back pocket for your passport.'],
  ['lens', 'tech', 249, null, 4.9, 66, shots('lens', 2), null, 8, 'Fast 50mm f/1.8 prime lens. Sharp, light and quiet, with creamy background blur for portraits and low-light shots.'],
  ['twin-camera', 'tech', 189, null, 4.7, 23, shots('twin-camera', 2), null, 3, 'A restored twin-lens reflex camera that shoots 120 film. Waist-level viewfinder, fully mechanical, tested and ready to load.'],
  ['instant-camera', 'tech', 99, 129, 4.6, 140, shots('instant-camera', 2), null, 14, 'Point, shoot and hold the print a minute later. Built-in flash, selfie mirror and a rechargeable battery.'],
  ['keyboard', 'tech', 79, null, 4.8, 402, shots('keyboard', 2), null, 26, 'Compact mechanical keyboard with hot-swappable tactile switches, PBT keycaps in mixed colours and USB-C.'],
  ['mouse', 'tech', 22, null, 4.5, 512, shots('mouse', 2), null, 60, 'Quiet wireless mouse with a 2.4 GHz receiver, three DPI levels and up to 18 months of battery life.'],
  ['tablet', 'tech', 299, 349, 4.6, 75, shots('tablet'), null, 9, '10-inch tablet with a sharp 2K display, 128 GB storage and all-day battery. Works with a stylus for notes and sketches.'],
  ['cactus', 'home', 18, null, 4.9, 231, shots('cactus', 2), null, 35, 'A tall, easy-going cactus in a terracotta pot. Needs bright light and a drink about once a month.'],
  ['bonsai', 'home', 45, null, 4.7, 54, shots('bonsai', 2), null, 7, 'Juniper bonsai, about 8 years old, in a shallow ceramic tray. Includes a simple care card.'],
  ['hanging-plant', 'home', 29, null, 4.6, 88, shots('hanging-plant', 2), null, 18, 'Trailing plant in a woven hanging basket. Fills an empty corner and copes well with indirect light.'],
  ['pendant-lamp', 'home', 59, null, 4.7, 61, shots('pendant-lamp', 2), null, 12, 'Industrial-style pendant with a matte grey metal shade and 1.5 m of adjustable cable. E27 fitting.'],
  ['stool', 'home', 35, null, 4.5, 39, shots('stool', 2), null, 20, 'Solid beech stool with a painted finish. Works as a seat, a side table or a plant stand.'],
  ['armchair', 'home', 249, 319, 4.8, 28, shots('armchair', 2), null, 5, 'Mid-century lounge chair with a curved back, soft woven upholstery and tapered oak legs.'],
  ['mug', 'home', 12, null, 4.9, 640, shots('mug', 2), null, 80, 'Stoneware mug with a matte black outside and a warm glazed inside. Holds 350 ml, dishwasher safe.'],
  ['glass-jar', 'home', 9, null, 4.8, 302, shots('glass-jar', 2), null, 70, 'Borosilicate glass storage jar with an airtight bamboo lid. Perfect for coffee, pasta or cookies.'],
  ['candle-holder', 'home', 16, null, 4.5, 74, shots('candle-holder', 2), null, 33, 'Hammered metal candle holder that throws a soft pattern of light. Fits standard tealights.'],
  ['grinders', 'home', 24, null, 4.6, 115, shots('salt-pepper', 2), null, 28, 'A pair of glass salt and pepper mills with adjustable ceramic grinders, from fine to coarse.'],
  ['hair-dryer', 'home', 49, 69, 4.6, 189, shots('hair-dryer', 2), null, 24, 'Ionic hair dryer with three heat settings, a cool shot button and a slim concentrator nozzle.'],
  ['tent', 'outdoor', 149, null, 4.7, 44, shots('tent', 2), null, 9, 'Freestanding two-person tent with a full rainfly, two doors and colour-coded poles. Pitches in about five minutes.'],
  ['skateboard', 'outdoor', 65, null, 4.6, 92, shots('skateboard', 2), null, 15, 'Plastic cruiser board with soft 59 mm wheels for a smooth ride on rough streets. Light enough to carry everywhere.'],
  ['jump-rope', 'outdoor', 14, null, 4.8, 207, shots('jump-rope', 2), null, 50, 'Tangle-free speed rope with foam handles and an adjustable cable. Great for warm-ups and HIIT.'],
  ['tennis-ball', 'outdoor', 9, null, 4.7, 333, shots('tennis-ball', 2), null, 90, 'Pressurised all-court tennis balls, sold as a can of three. Consistent bounce on hard and clay courts.'],
  ['football', 'outdoor', 29, null, 4.6, 128, shots('football', 2), null, 40, 'Size 5 match ball with a thermally bonded cover for a true flight and a soft touch.'],
  ['sport-watch', 'outdoor', 119, 149, 4.5, 58, shots('sport-watch', 2), null, 11, 'Rugged GPS sport watch with heart-rate tracking, 100 m water resistance and up to 14 days of battery.'],
].map(([id, category, price, was, rating, reviews, images, sizes, stock, desc]) => ({ id, category, price, was, rating, reviews, images, sizes, stock, desc }));
