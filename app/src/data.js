// Starting shop data. Once the owner saves in the owner app or #/owner, the shop reads from Firestore instead.

// OWNER LOCK. While this list is empty, any signed-in account can open the owner tools (temporary).
// Put the owner's email here (and in the Firestore rules' owners() list) to make them his only.
export const OWNER_EMAILS = []

// Free push alerts via ntfy.sh. The owner subscribes to this topic in the ntfy app. Keep it hard to guess.
export const NTFY_TOPIC = 'nameshop-e949c6f5df3f'
export const SITE_URL = 'https://plodroid.github.io/3myreda/'
export const isOwner = (user) => !!user && (OWNER_EMAILS.length === 0 || OWNER_EMAILS.includes((user.email || '').toLowerCase()))

export const defaultSettings = {
  storeName: 'Name',
  email: 'hello@example.com',
  location: 'Europe',
  leadTime: '3–5 business days to make',
  shippingEUR: 4.9,
  freeShippingOverEUR: 60,
  rates: { EUR: 1, USD: 1.16, GBP: 0.87 }, // 1 EUR = x. Edit in the owner panel.
}

// tint = background of the product tiles, ink = text and accents for that category
export const categories = [
  { id: 'clothing', name: 'Clothing', machine: 'Garment printer', tint: '#e6edff', ink: '#2453d6',
    blurb: 'T-shirts, hoodies and sweatpants printed with your logo or artwork.' },
  { id: 'printed', name: 'Printed', machine: 'Universal mould printer', tint: '#ffe9df', ink: '#d6461a',
    blurb: 'Full-wrap prints on phone cases, earbud cases, mice, keycaps and more. The film wraps every curve.' },
  { id: 'engraved', name: 'Engraved', machine: 'Precision laser', tint: '#f8eccd', ink: '#9a6a00',
    blurb: 'Laser engraving on metal, glass, stone and wood. QR codes, keychains, bookmarks and engraved jewellery.' },
]

const c = (name, hex) => ({ name, hex })
const clothes = [c('Black', '#1d1d1f'), c('White', '#f5f5f5'), c('Heather grey', '#a8a8ad'), c('Navy', '#1f2a4d'), c('Royal blue', '#2453d6'),
  c('Forest', '#1f5e3a'), c('Sage', '#a9bba1'), c('Red', '#c8262d'), c('Burgundy', '#6d1f2c'), c('Sand', '#d9cdb4'), c('Lilac', '#c3b3e6'), c('Mustard', '#d9a440')]
const fit = { label: 'Fit', values: ['Unisex', 'Men', 'Women', 'Kids'] }
const sizes = { label: 'Size', values: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'] }
const print = { label: 'Print', values: ['Front', 'Back', 'Front and back', 'Left chest'] }
const base = [c('White', '#f5f5f5'), c('Black', '#1d1d1f'), c('Clear', '#dfe8ee'), c('Pink', '#f2b8c6'), c('Sky', '#9cc8f0'), c('Mint', '#a8dcc0'), c('Lilac', '#c9b8e8')]
const design = { label: 'Design', values: ['Your own design', 'Photo', 'Name and pattern', 'Solid colour'] }

// Grouped options (like phone models) use "groups": brand → models.
export const defaultProducts = [
  { id: 'tshirt', name: 'T-shirt', category: 'clothing', priceEUR: 22, salePriceEUR: null, sold: 940,
    description: 'Soft 180gsm cotton crew neck. Printed with your logo, artwork or text.',
    colours: clothes, options: [fit, { label: 'Style', values: ['Regular', 'Oversized', 'V-neck', 'Long sleeve'] }, sizes, print], stock: 300, featured: true },
  { id: 'hoodie', name: 'Hoodie', category: 'clothing', priceEUR: 45, salePriceEUR: null, sold: 610,
    description: 'Brushed-back fleece with a lined hood. Printed on the chest, back or both.',
    colours: clothes, options: [fit, { label: 'Style', values: ['Pullover', 'Zip-up', 'Oversized', 'Cropped'] }, sizes, print], stock: 200, featured: true },
  { id: 'sweatpants', name: 'Sweatpants', category: 'clothing', priceEUR: 39, salePriceEUR: 34, sold: 380,
    description: 'Heavyweight joggers with deep pockets. Print down the leg or on the hip.',
    colours: clothes, options: [fit, { label: 'Style', values: ['Cuffed joggers', 'Straight leg', 'Wide leg'] }, sizes, { label: 'Print', values: ['Left leg', 'Right leg', 'Hip', 'Back pocket'] }], stock: 150, featured: true },

  { id: 'phone-case', name: 'Phone case', category: 'printed', priceEUR: 19, salePriceEUR: null, sold: 1250,
    description: 'Printed all the way round, edges included. The film is vacuum-wrapped onto the case, so the print follows every curve.',
    colours: base, options: [
      { label: 'Model', groups: {
        Apple: ['iPhone 17 Pro Max', 'iPhone 17 Pro', 'iPhone 17 Air', 'iPhone 17', 'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16', 'iPhone 16e', 'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15', 'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14', 'iPhone 13 Pro Max', 'iPhone 13 Pro', 'iPhone 13', 'iPhone 13 mini', 'iPhone 12', 'iPhone 11', 'iPhone SE'],
        Samsung: ['Galaxy S25 Ultra', 'Galaxy S25+', 'Galaxy S25', 'Galaxy S24 Ultra', 'Galaxy S24+', 'Galaxy S24', 'Galaxy S24 FE', 'Galaxy S23 Ultra', 'Galaxy S23', 'Galaxy A56', 'Galaxy A55', 'Galaxy A36', 'Galaxy A35', 'Galaxy A16', 'Galaxy Z Flip 6', 'Galaxy Z Fold 6'],
        Google: ['Pixel 10 Pro', 'Pixel 10', 'Pixel 9 Pro XL', 'Pixel 9 Pro', 'Pixel 9', 'Pixel 9a', 'Pixel 8a'],
        Xiaomi: ['Xiaomi 15', 'Xiaomi 14', 'Redmi Note 14 Pro', 'Redmi Note 13'],
        Other: ['OnePlus 13', 'OnePlus 12', 'Huawei P60', 'Oppo Reno 12', 'Nothing Phone (3a)'],
      } },
      { label: 'Case type', values: ['Soft grip', 'Hard shell', 'MagSafe'] },
      { label: 'Finish', values: ['Glossy', 'Matte'] }, design], stock: 500, featured: true },
  { id: 'earbuds-case', name: 'Earbuds case', category: 'printed', priceEUR: 15, salePriceEUR: null, sold: 520,
    description: 'Full-wrap printed case for your earbuds, lid and sides included.',
    colours: base, options: [
      { label: 'Model', groups: {
        Apple: ['AirPods Pro 3', 'AirPods Pro 2', 'AirPods 4', 'AirPods 3', 'AirPods 2'],
        Samsung: ['Galaxy Buds3 Pro', 'Galaxy Buds3', 'Galaxy Buds FE', 'Galaxy Buds2 Pro'],
        Other: ['Pixel Buds Pro 2', 'Nothing Ear', 'Beats Fit Pro'],
      } }, { label: 'Finish', values: ['Glossy', 'Matte'] }, design], stock: 300, featured: true },
  { id: 'mouse', name: 'Printed mouse', category: 'printed', priceEUR: 29, salePriceEUR: null, sold: 210,
    description: 'A wireless mouse with your design printed over the whole shell.',
    colours: base, options: [{ label: 'Mouse', values: ['Compact wireless', 'Ergonomic wireless', 'Gaming (RGB)'] }, { label: 'Finish', values: ['Glossy', 'Matte'] }, design], stock: 80, featured: false },
  { id: 'keycaps', name: 'Keycaps', category: 'printed', priceEUR: 24, salePriceEUR: null, sold: 330,
    description: 'PBT keycaps with the print wrapped over the top and sides. Fits Cherry MX style switches.',
    colours: base, options: [{ label: 'Set', values: ['Escape + Enter', '8 accent keys', '60% set', '75% set', 'Full size'] }, { label: 'Layout', values: ['ANSI (US)', 'ISO (UK/EU)'] }, { label: 'Profile', values: ['Cherry', 'OEM', 'XDA'] }, design], stock: 120, featured: false },
  { id: 'joystick-caps', name: 'Joystick caps', category: 'printed', priceEUR: 12, salePriceEUR: null, sold: 260,
    description: 'Printed thumbstick caps for your controller. Sold as a pair.',
    colours: base, options: [{ label: 'Controller', values: ['PS5 DualSense', 'PS4 DualShock', 'Xbox Series', 'Switch Pro', 'Switch 2 Pro'] }, { label: 'Height', values: ['Standard', 'Raised'] }, design], stock: 150, featured: false },
  { id: 'watch-case', name: 'Smartwatch case', category: 'printed', priceEUR: 14, salePriceEUR: null, sold: 140,
    description: 'Slim bumper case for your watch, printed all the way round.',
    colours: base, options: [{ label: 'Watch', groups: {
      'Apple Watch': ['41 mm', '42 mm', '44 mm', '45 mm', '46 mm', '49 mm (Ultra)'],
      Samsung: ['Galaxy Watch 40 mm', 'Galaxy Watch 44 mm'],
    } }, design], stock: 90, featured: false },

  { id: 'qr-plate', name: 'QR code plate', category: 'engraved', priceEUR: 18, salePriceEUR: null, sold: 450,
    description: 'Your link as a laser-engraved QR code. For menus, shop counters, Wi-Fi and socials. Send the link at checkout.',
    colours: [c('Brushed steel', '#b9bcc0'), c('Black steel', '#2b2b2e'), c('Walnut', '#6b4a2f'), c('Bamboo', '#d8b77a'), c('Slate', '#4b5157')],
    options: [{ label: 'Size', values: ['5 × 5 cm', '8 × 8 cm', '10 × 10 cm', '15 × 15 cm'] }, { label: 'Mount', values: ['Adhesive back', 'Screw holes', 'Desk stand'] }], stock: 100, featured: true },
  { id: 'keychain', name: 'Keychain', category: 'engraved', priceEUR: 12, salePriceEUR: null, sold: 870,
    description: 'Laser-engraved keychain with a name, date, logo or tiny drawing.',
    colours: [c('Steel', '#b9bcc0'), c('Gold', '#d4af5a'), c('Black', '#2b2b2e'), c('Walnut', '#6b4a2f'), c('Bamboo', '#d8b77a')],
    options: [{ label: 'Shape', values: ['Rectangle', 'Round', 'Heart', 'Dog tag', 'Guitar pick'] }, { label: 'Sides', values: ['One side', 'Both sides'] }], stock: 250, featured: true },
  { id: 'bookmark', name: 'Metal bookmark', category: 'engraved', priceEUR: 14, salePriceEUR: null, sold: 300,
    description: 'Thin stainless steel bookmark with a quote, name or pattern engraved along it.',
    colours: [c('Steel', '#b9bcc0'), c('Gold', '#d4af5a'), c('Rose gold', '#d9a093'), c('Black', '#2b2b2e')],
    options: [{ label: 'Shape', values: ['Classic', 'Arrow', 'Feather', 'Leaf'] }, { label: 'Tassel', values: ['None', 'Black', 'Red', 'Navy', 'Gold'] }], stock: 160, featured: false },
  { id: 'jewellery', name: 'Engraved jewellery', category: 'engraved', priceEUR: 29, salePriceEUR: null, sold: 520,
    description: 'Bar bracelets, tag pendants and rings in steel, with your words or coordinates engraved.',
    colours: [c('Steel', '#c6c8cc'), c('Gold', '#d4af5a'), c('Rose gold', '#d9a093'), c('Black', '#2b2b2e')],
    options: [{ label: 'Piece', values: ['Bar bracelet', 'Tag pendant', 'Round pendant', 'Band ring', 'Cufflinks'] }, { label: 'Size', values: ['Small', 'Medium', 'Large'] }, { label: 'Engraving', values: ['Front', 'Front and back', 'Inside (rings)'] }], stock: 120, featured: true },
  { id: 'glass', name: 'Engraved glass', category: 'engraved', priceEUR: 16, salePriceEUR: null, sold: 280,
    description: 'Frosted laser engraving that survives the dishwasher.',
    colours: [c('Clear', '#dfe8ee'), c('Smoke', '#8a9096'), c('Amber', '#c98a3a')],
    options: [{ label: 'Glass', values: ['Tumbler', 'Pint glass', 'Wine glass', 'Beer mug', 'Shot glass'] }, { label: 'Set', values: ['Single', 'Pair', 'Set of 4'] }], stock: 140, featured: false },
  { id: 'slate-coasters', name: 'Stone coasters', category: 'engraved', priceEUR: 22, salePriceEUR: null, sold: 190,
    description: 'Natural slate coasters with a logo, map or initials engraved in light grey.',
    colours: [c('Slate', '#4b5157'), c('Marble', '#e7e5e1'), c('Granite', '#6c6a66')],
    options: [{ label: 'Shape', values: ['Round', 'Square', 'Hexagon'] }, { label: 'Set', values: ['Set of 2', 'Set of 4', 'Set of 6'] }], stock: 70, featured: false },
  { id: 'wood-sign', name: 'Wooden sign', category: 'engraved', priceEUR: 34, salePriceEUR: null, sold: 160,
    description: 'Engraved wooden sign or board for a door, a shop counter or a kitchen.',
    colours: [c('Oak', '#c39a62'), c('Walnut', '#6b4a2f'), c('Bamboo', '#d8b77a'), c('Birch', '#e3cfa6')],
    options: [{ label: 'Item', values: ['Door sign', 'Cutting board', 'Serving board', 'Wall plaque'] }, { label: 'Size', values: ['Small', 'Medium', 'Large'] }], stock: 50, featured: false },
  { id: 'metal-cards', name: 'Metal business cards', category: 'engraved', priceEUR: 39, salePriceEUR: null, sold: 120,
    description: 'Business cards engraved on steel. Name, logo and a QR code on the back.',
    colours: [c('Black steel', '#2b2b2e'), c('Brushed steel', '#b9bcc0'), c('Gold', '#d4af5a')],
    options: [{ label: 'Pack', values: ['10 cards', '25 cards', '50 cards', '100 cards'] }, { label: 'Sides', values: ['One side', 'Both sides'] }], stock: 60, featured: false },
]

// Options as text, one per line: "Size: S, M, L". Grouped lists use "Group / value": "Model: Apple / iPhone 16, Samsung / Galaxy S25".
export const optionsToText = (opts = []) => opts.map((x) => `${x.label}: ${x.groups ? Object.entries(x.groups).flatMap(([g, v]) => v.map((m) => `${g} / ${m}`)).join(', ') : x.values.join(', ')}`).join('\n')
export function textToOptions(t) {
  return t.split('\n').map((l) => l.split(':')).filter((x) => x.length > 1 && x[0].trim()).map(([label, ...rest]) => {
    const vals = rest.join(':').split(',').map((v) => v.trim()).filter(Boolean)
    if (!vals.some((v) => v.includes(' / '))) return { label: label.trim(), values: vals }
    const groups = {}
    for (const v of vals) { const [g, m] = v.includes(' / ') ? v.split(' / ') : ['Other', v]; (groups[g.trim()] ||= []).push(m.trim()) }
    return { label: label.trim(), groups }
  }).filter((x) => x.values?.length || x.groups)
}
