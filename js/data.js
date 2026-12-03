'use strict';
/* ============================================================
   CONFIG — change store settings here
   ============================================================ */
const CONFIG = {
  storeName: 'RedaGo',
  // display currencies, as units per 1 USD. Demo rates: £1 ≈ $1.31 ≈ 300 DZD
  currencies: { USD: 1, GBP: 1 / 1.31, DZD: 300 / 1.31 },
  defaultCurrency: 'USD',
  defaultLang: 'en',
  freeShippingThreshold: 60, // USD
  flatShipping: 5,
  promoCodes: { BF30: { percent: 30 }, DEMO10: { percent: 10 }, FREESHIP: { freeShipping: true } },
  storageKey: 'redago:v2',
  orderPrefix: 'RG',
};

const CATS = ['fashion', 'tech', 'home', 'outdoor', 'bags'];
const CAT_ART = { all: 'shopping_bags', fashion: 't-shirt', tech: 'headphone', home: 'house', outdoor: 'tent', bags: 'wrapped_gift' };

/* ============================================================
   CATALOG — prices in USD. Order matters: names in i18n.js follow it.
   [slug, category, price, was, rating, sold, claimed%, sizes?]
   ============================================================ */
const APPAREL = ['XS', 'S', 'M', 'L', 'XL'];
const SHOES = ['40', '41', '42', '43', '44'];
const products = [
  ['cross-flannel', 'fashion', 23.9, 59, 4.8, 12600, 82, APPAREL],
  ['smartwatch', 'tech', 19.9, 65, 4.7, 48200, 91],
  ['air-fryer', 'home', 34.5, 89, 4.9, 21400, 76],
  ['hair-dryer', 'home', 14.8, 39, 4.6, 9800, 64],
  ['backpack', 'bags', 27.9, 72, 4.8, 7300, 58],
  ['mug', 'home', 4.9, 14, 4.9, 65100, 88],
  ['sunglasses', 'fashion', 6.5, 22, 4.5, 33900, 71],
  ['headlamp', 'outdoor', 8.9, 25, 4.7, 18700, 49],
  ['drawing-tablet', 'tech', 29.9, 75, 4.6, 5200, 67],
  ['duffel', 'bags', 22.4, 55, 4.7, 4100, 43],
  ['helmet', 'outdoor', 17.9, 45, 4.8, 6900, 55],
  ['gold-watch', 'fashion', 12.9, 49, 4.4, 27500, 93],
  ['glass-jar', 'home', 3.9, 11, 4.8, 41200, 79],
  ['boots', 'outdoor', 32.0, 84, 4.7, 8800, 61, SHOES],
  ['bike-computer', 'tech', 24.5, 60, 4.3, 2300, 37],
  ['goggles', 'outdoor', 15.9, 42, 4.6, 5600, 52],
  ['loafers', 'fashion', 21.0, 54, 4.5, 3900, 46, SHOES],
  ['dry-bag', 'bags', 13.5, 34, 4.8, 11300, 73],
  ['snowboard', 'outdoor', 119, 260, 4.9, 640, 85],
  ['grinders', 'home', 7.2, 19, 4.6, 15800, 57],
  ['sport-watch', 'tech', 26.8, 78, 4.7, 13100, 69],
  ['candle-holder', 'home', 5.4, 16, 4.5, 6200, 34],
  ['jacket', 'fashion', 36.9, 99, 4.8, 10400, 80, APPAREL],
  ['compass', 'outdoor', 9.9, 24, 4.6, 2900, 29],
].map(([slug, category, price, was, rating, sold, claimed, sizes], i) => {
  const shot = (k) => `assets/cross-flannel_${k}_showcase.jpg`;
  const flannel = slug === 'cross-flannel';
  const image = flannel ? shot('front_on_person') : `assets/p/${slug}.webp`;
  return {
    id: slug, i, category, price, was, rating, sold, claimed, sizes: sizes || null, stock: slug === 'snowboard' ? 4 : 20,
    image, hover: flannel ? shot('back_on_person') : null,
    gallery: flannel ? [shot('detail'), shot('front_on_person'), shot('back_on_person')] : [image],
    off: Math.round((1 - price / was) * 100),
  };
});
