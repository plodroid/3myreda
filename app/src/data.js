// Everything the owner can change lives here as defaults.
// The owner panel (#/owner) saves edits in the browser and can export them as JSON.

export const defaultSettings = {
  storeName: 'Name',
  tagline: 'Printed, stuck and engraved to order.',
  intro: 'Three machines in one small European workshop. Pick a piece, add your words or artwork, and we make it for you.',
  email: 'hello@example.com',
  location: 'Europe',
  leadTime: '3–5 working days to make',
  shippingEUR: 4.9,
  freeShippingOverEUR: 60,
  rates: { EUR: 1, USD: 1.16, GBP: 0.87 }, // 1 EUR = x. Edit in the owner panel.
  ownerPin: '0000',
}

export const categories = [
  { id: 'clothing', name: 'Clothing', machine: 'Garment printer', blurb: 'Hoodies, sweatpants and tees, printed with your logo or artwork.' },
  { id: 'printed', name: 'Printed', machine: 'UV & sticker printer', blurb: 'Phone cases, earpod cases, keycaps and mugs, printed edge to edge.' },
  { id: 'engraved', name: 'Engraved', machine: 'Precision laser', blurb: 'Watches, jewellery, glass, metal and acrylic, engraved by laser.' },
]

export const machines = [
  {
    id: 'clothing', name: 'The garment printer', verb: 'Printed',
    text: 'Logos, names and full artwork pressed into cotton. Soft hand-feel, washes at 30°.',
    makes: ['Hoodies', 'Sweatpants', 'T-shirts'], img: 'photos/mh09-blue.webp',
  },
  {
    id: 'printed', name: 'The UV printer', verb: 'Stuck',
    text: 'Ink cured by light straight onto hard surfaces and sticker film. Sharp to the edge.',
    makes: ['Phone cases', 'Earpod cases', 'Keycaps', 'Mugs'], img: 'photos/keyboard.webp',
  },
  {
    id: 'engraved', name: 'The precision laser', verb: 'Engraved',
    text: 'A beam a fraction of a millimetre wide draws into glass, steel, brass and acrylic. It never wears off.',
    makes: ['Watches', 'Jewellery', 'Glassware', 'Metalware', 'Acrylic signs'], img: 'photos/gold-watch.webp',
  },
]

const P = (f) => `photos/${f}.webp`
const v = (name, hex, f) => ({ name, hex, img: f ? P(f) : '' })
const size = (values) => ({ label: 'Size', values })
const S = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const chest = { x: 50, y: 40 }

// colours: each colour can have its own photo. options: any number of choices (size, model, finish...).
// print: where the customer's text is previewed on the photo, in % of the picture.
export const defaultProducts = [
  { id: 'everyday-tee', name: 'Everyday T-shirt', category: 'clothing', priceEUR: 25, salePriceEUR: null,
    description: 'Soft 180gsm cotton crew neck with a regular fit. Your print goes on the chest.',
    colours: [v('Black', '#1f1f21', 'ms03-black'), v('Grey', '#9a9a9c', 'ms03-gray'), v('Forest', '#1d6b3a', 'ms03-green'), v('Mustard', '#d9a440', 'ms03-orange'),
      v('Navy', '#232847', 'ms01-blue'), v('Sand', '#ddd6c2', 'ms01-brown'), v('Lemon', '#ecea8a', 'ms01-yellow')],
    options: [size(S)], print: chest, personalise: 'Text for the chest print', stock: 120, featured: true },
  { id: 'vneck-tee', name: 'V-neck T-shirt', category: 'clothing', priceEUR: 27, salePriceEUR: 22,
    description: 'Lightweight sports-feel jersey with a clean V neck. Prints sharp in one or full colour.',
    colours: [v('Sky', '#2ea6ec', 'ms11-blue'), v('Mint', '#7fe0b0', 'ms11-green'), v('Lemon', '#ece97a', 'ms11-yellow')],
    options: [size(S)], print: chest, personalise: 'Text for the chest print', stock: 60, featured: true },
  { id: 'longsleeve-tee', name: 'Long-sleeve T-shirt', category: 'clothing', priceEUR: 32, salePriceEUR: null,
    description: 'Raglan long sleeve with contrast stitching. Chest or sleeve print.',
    colours: [v('Black', '#1a1a1a', 'ms07-black'), v('Grey', '#8c8c8e', 'ms07-green'), v('White', '#f4f4f4', 'ms07-white')],
    options: [size(S), { label: 'Print position', values: ['Chest', 'Left sleeve', 'Back'] }], print: chest, personalise: 'Text to print', stock: 45, featured: false },
  { id: 'fitted-tee', name: 'Fitted T-shirt', category: 'clothing', priceEUR: 25, salePriceEUR: null,
    description: 'Slim fitted cut with a scoop neck and stretch.',
    colours: [v('Blue', '#1e90e8', 'ws09-blue'), v('Red', '#c0141c', 'ws09-red'), v('White', '#e9e9ea', 'ws09-white')],
    options: [size(['XS', 'S', 'M', 'L', 'XL'])], print: { x: 50, y: 44 }, personalise: 'Text for the front', stock: 50, featured: false },
  { id: 'pullover-hoodie', name: 'Pullover hoodie', category: 'clothing', priceEUR: 49, salePriceEUR: null,
    description: 'Brushed-back fleece, kangaroo pocket, lined hood. Chest, back or both.',
    colours: [v('Aqua', '#2fbfbf', 'mh09-blue'), v('Mint', '#79d39a', 'mh09-green'), v('Coral', '#e3747a', 'mh09-red')],
    options: [size(S), { label: 'Print position', values: ['Chest', 'Back', 'Chest and back'] }], print: { x: 47, y: 42 }, personalise: 'Text for the print', stock: 40, featured: true },
  { id: 'zip-hoodie', name: 'Zip hoodie', category: 'clothing', priceEUR: 55, salePriceEUR: null,
    description: 'Two-tone full-zip hoodie. Prints on the back or the left chest.',
    colours: [v('Black', '#1d1d1f', 'mh07-black'), v('Grey', '#6e6e70', 'mh07-gray'), v('Forest', '#1f5e3a', 'mh07-green')],
    options: [size(S), { label: 'Print position', values: ['Left chest', 'Back'] }], print: null, personalise: 'Text for the print', stock: 30, featured: false },
  { id: 'sweatpants', name: 'Relaxed sweatpants', category: 'clothing', priceEUR: 44, salePriceEUR: null,
    description: 'Loose jersey joggers with a drawstring and deep pockets. Print down the leg.',
    colours: [v('Black', '#1d1d1f', 'mp01-black'), v('Heather grey', '#b3b3b5', 'mp01-gray'), v('Lavender', '#9d9fe0', 'mp01-purple')],
    options: [size(S), { label: 'Leg length', values: ['Regular', 'Long'] }], print: null, personalise: 'Text down the leg', stock: 35, featured: true },
  { id: 'track-pants', name: 'Track pants', category: 'clothing', priceEUR: 42, salePriceEUR: null,
    description: 'Straight-leg track pants in a smooth technical fabric.',
    colours: [v('Black', '#1d1d1f', 'mp04-black'), v('Charcoal', '#59595c', 'mp04-gray'), v('Forest', '#1b6b38', 'mp04-green')],
    options: [size(S)], print: null, personalise: 'Text down the leg', stock: 30, featured: false },

  { id: 'phone-case', name: 'Custom phone case', category: 'printed', art: 'phonecase', priceEUR: 22, salePriceEUR: null,
    description: 'Slim shock-absorbing case, UV printed with your photo, name or pattern.',
    colours: [v('Blush', '#f2c6c2'), v('Black', '#1d1d1f'), v('Sky', '#9cc8f0'), v('Sage', '#a9c4a5'), v('Lilac', '#c9b8e8'), v('Frost', '#e8e8ed')],
    options: [
      { label: 'Model', values: ['iPhone 13', 'iPhone 13 Pro', 'iPhone 14', 'iPhone 14 Pro', 'iPhone 15', 'iPhone 15 Pro', 'iPhone 15 Pro Max', 'iPhone 16', 'iPhone 16 Pro', 'iPhone 16 Pro Max', 'iPhone 17', 'iPhone 17 Pro', 'iPhone 17 Pro Max', 'Galaxy S24', 'Galaxy S25', 'Galaxy S25 Ultra', 'Pixel 9', 'Pixel 9 Pro'] },
      { label: 'Finish', values: ['Matte', 'Glossy'] },
      { label: 'MagSafe ring', values: ['No', 'Yes'] },
    ], personalise: 'Name on the back', stock: 80, featured: true },
  { id: 'earpods-case', name: 'Earpods case', category: 'printed', art: 'earpods', priceEUR: 14, salePriceEUR: null,
    description: 'Silicone case for AirPods, printed with initials or a tiny logo.',
    colours: [v('Mint', '#a8c5b5'), v('Black', '#1d1d1f'), v('Cloud', '#f5f5f7'), v('Peach', '#f6c7a8')],
    options: [{ label: 'Model', values: ['AirPods 2', 'AirPods 3', 'AirPods 4', 'AirPods Pro 2'] }], personalise: 'Initials', stock: 50, featured: false },
  { id: 'keycap-set', name: 'Printed keycap set', category: 'printed', priceEUR: 29, salePriceEUR: null,
    description: 'PBT keycaps for Cherry MX style switches, dye-printed with your letters, icons or colours.',
    colours: [v('Classic white', '#f2f2f2', 'keyboard'), v('Rainbow', '#f4c430', 'keyboard-2')],
    options: [{ label: 'Set', values: ['8 accent keys', '60% full set', '75% full set', 'Full size'] }, { label: 'Layout', values: ['ANSI (US)', 'ISO (UK/EU)'] }],
    personalise: 'Letters or word to print', stock: 25, featured: true },
  { id: 'printed-mug', name: 'Printed mug', category: 'printed', priceEUR: 16, salePriceEUR: null,
    description: 'Ceramic mug with a coloured inside. Dishwasher-safe print all the way round.',
    colours: [v('Black / honey', '#1d1d1f', 'mug'), v('Black close-up', '#1d1d1f', 'mug-2')],
    options: [{ label: 'Size', values: ['330 ml', '450 ml'] }], personalise: 'Name or line to print', stock: 70, featured: false },

  { id: 'engraved-watch', name: 'Engraved watch', category: 'engraved', priceEUR: 89, salePriceEUR: 75,
    description: 'Gold-tone steel watch with a mesh strap. A message is laser engraved on the back of the case.',
    colours: [v('Gold', '#c9a86a', 'gold-watch'), v('Gold, strap view', '#c9a86a', 'gold-watch-2')],
    options: [{ label: 'Strap', values: ['Mesh', 'Leather'] }, { label: 'Engraving font', values: ['Sans', 'Serif', 'Script'] }], personalise: 'Message for the back', stock: 15, featured: true },
  { id: 'name-pendant', name: 'Engraved pendant', category: 'engraved', art: 'pendant', priceEUR: 45, salePriceEUR: null,
    description: 'Round stainless steel pendant, laser engraved front and back.',
    colours: [v('Gold', '#c9a86a'), v('Silver', '#d1d1d6'), v('Rose', '#e5b8a8')],
    options: [{ label: 'Chain length', values: ['40 cm', '45 cm', '50 cm', '55 cm'] }], personalise: 'Name or date', stock: 20, featured: true },
  { id: 'glass-jar', name: 'Engraved glass jar', category: 'engraved', priceEUR: 19, salePriceEUR: null,
    description: 'Clear glass storage jar with a bamboo lid. Frosted laser engraving on the glass.',
    colours: [v('Clear', '#dbe7ee', 'glass-jar-2'), v('Clear, close-up', '#dbe7ee', 'glass-jar')],
    options: [{ label: 'Size', values: ['500 ml', '1 L', '1.5 L'] }], personalise: 'Label to engrave', stock: 35, featured: false },
  { id: 'candle-holder', name: 'Engraved candle holder', category: 'engraved', priceEUR: 29, salePriceEUR: null,
    description: 'Heavy hammered-metal tealight holder with an engraved band.',
    colours: [v('Pewter', '#9a9a9c', 'candle-holder-2'), v('Pewter, close-up', '#9a9a9c', 'candle-holder')],
    options: [{ label: 'Size', values: ['Small', 'Large'] }], personalise: 'Word or date', stock: 20, featured: false },
  { id: 'acrylic-sign', name: 'Acrylic light sign', category: 'engraved', art: 'acrylic', priceEUR: 55, salePriceEUR: null,
    description: 'Clear 5mm acrylic on a lit wooden base. The engraving glows when switched on.',
    colours: [v('Warm white', '#ffd60a'), v('Ice blue', '#0a84ff'), v('Pink', '#ff5fa2')],
    options: [{ label: 'Size', values: ['A5', 'A4'] }, { label: 'Power', values: ['USB', 'Battery'] }], personalise: 'Word or name to light up', stock: 12, featured: true },
]
