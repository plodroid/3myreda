'use strict';
/* ============================================================
   CONFIG — change store settings here
   ============================================================ */
const CONFIG = {
  storeName: 'Maison Réda',
  currency: 'USD',
  languages: { en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' }, // code -> Intl locale
  defaultLang: 'en',
  freeShippingThreshold: 100,
  flatShipping: 8,
  promoCodes: { DEMO10: { percent: 10 }, FREESHIP: { freeShipping: true } },
  storageKey: 'maison-reda:v1',
  orderPrefix: 'MR',
  devMarkUntranslated: false, // true (or ?dev in the URL) marks fields that fell back to English
};

/* ============================================================
   CATALOG
   Every product is one self-contained entry with all languages.
   ============================================================ */
const L = (en, es, fr, de) => ({ en, es, fr, de });

/** The 3-photo block for one product: front (card), back (hover), detail (product-page hero). */
const shots = (slug, ext = 'jpg') => {
  const front = `assets/${slug}_front_on_person_showcase.${ext}`;
  const back = `assets/${slug}_back_on_person_showcase.${ext}`;
  const detail = `assets/${slug}_detail_showcase.${ext}`;
  return { frontImage: front, hoverImage: back, gallery: [front, back, detail], primaryGalleryImage: detail };
};

const CATEGORIES = {
  shirts: L('Shirts', 'Camisas', 'Chemises', 'Hemden'),
  ceramics: L('Ceramics', 'Cerámica', 'Céramique', 'Keramik'),
  candles: L('Candles', 'Velas', 'Bougies', 'Kerzen'),
  bags: L('Bags', 'Bolsos', 'Sacs', 'Taschen'),
  prints: L('Prints', 'Láminas', 'Affiches', 'Drucke'),
};

const COLORS = {
  charcoal: { hex: '#2b2b2e', name: L('Charcoal Plaid', 'Cuadros carbón', 'Carreaux anthracite', 'Anthrazit-Karo') },
  oat: { hex: '#d8cdb8', name: L('Oat', 'Avena', 'Avoine', 'Hafer') },
  ink: { hex: '#22252d', name: L('Ink', 'Tinta', 'Encre', 'Tinte') },
  clay: { hex: '#b56a4c', name: L('Clay', 'Arcilla', 'Argile', 'Ton') },
  natural: { hex: '#e8e0cf', name: L('Natural', 'Natural', 'Naturel', 'Natur') },
  cobalt: { hex: '#2438c9', name: L('Cobalt', 'Cobalto', 'Cobalt', 'Kobalt') },
};
const color = (id, images = null) => ({ id, ...COLORS[id], images });

const BADGES = {
  new: L('New', 'Nuevo', 'Nouveau', 'Neu'),
  best: L('Bestseller', 'Más vendido', 'Meilleure vente', 'Bestseller'),
  low: L('Low stock', 'Pocas unidades', 'Stock limité', 'Wenig Bestand'),
};

/* Objects use images: null -> CSS placeholder. To add photos later: color('oat', shots('stoneware-mug')) */
const products = [
  {
    id: 'p1', slug: 'cross-flannel', kind: 'apparel', category: 'shirts', price: 68, compareAtPrice: 85, badge: 'new',
    colors: [color('charcoal', shots('cross-flannel'))],
    sizes: ['XS', 'S', 'M', 'L', 'XL'], soldOutSizes: ['XS'],
    stock: 14, rating: 4.8, reviewCount: 126, featured: true, added: '2026-11-20',
    name: L('Rhinestone Cross Plaid Flannel', 'Franela de cuadros con cruces y strass', 'Chemise en flanelle à carreaux, croix et strass', 'Karo-Flanellhemd mit Strass-Kreuzen'),
    description: L(
      'A boxy charcoal plaid overshirt with an open camp collar, lines of tiny studs down the front and a cluster of crosses at the lower back.',
      'Sobrecamisa recta de cuadros carbón con cuello abierto, líneas de pequeños brillantes en el frente y un grupo de cruces en la parte baja de la espalda.',
      'Surchemise droite à carreaux anthracite, col ouvert, lignes de petits strass sur le devant et un bouquet de croix au bas du dos.',
      'Gerade geschnittenes Anthrazit-Karo-Hemd mit offenem Reverskragen, feinen Strass-Linien vorne und einer Gruppe von Kreuzen unten am Rücken.'),
    details: L(
      ['Relaxed, slightly cropped fit', 'Open camp collar, full button front', 'Rhinestone detailing on the front', 'Cross motifs on the back in silver, blue and lime'],
      ['Corte holgado y ligeramente corto', 'Cuello abierto y botonadura completa', 'Detalles de strass en el frente', 'Cruces en la espalda en plata, azul y lima'],
      ['Coupe ample, légèrement courte', 'Col ouvert, boutonnage complet', 'Détails en strass sur le devant', 'Croix au dos en argent, bleu et citron vert'],
      ['Lässige, leicht verkürzte Passform', 'Offener Reverskragen, durchgehende Knopfleiste', 'Strass-Details auf der Vorderseite', 'Kreuzmotive am Rücken in Silber, Blau und Limette']),
    material: L('Brushed cotton-blend flannel', 'Franela de mezcla de algodón cepillada', 'Flanelle de coton mélangé grattée', 'Angeraute Flanell-Baumwollmischung'),
    care: L('Wash cold inside out. Hang dry. Do not iron on embellishments.', 'Lavar en frío del revés. Secar colgada. No planchar los adornos.', 'Laver à froid sur l’envers. Sécher sur cintre. Ne pas repasser les ornements.', 'Kalt auf links waschen. Hängend trocknen. Verzierungen nicht bügeln.'),
  },
  {
    id: 'p2', slug: 'stoneware-mug', kind: 'object', category: 'ceramics', price: 24, badge: 'best',
    colors: [color('oat'), color('ink')], sizes: null, stock: 32, rating: 4.9, reviewCount: 311, featured: true, added: '2026-09-02',
    name: L('Stoneware Mug', 'Taza de gres', 'Mug en grès', 'Steinzeugbecher'),
    description: L('A weighty, hand-glazed mug with a thumb-friendly handle.', 'Una taza con cuerpo, esmaltada a mano y con un asa muy cómoda.', 'Un mug généreux, émaillé à la main, à l’anse agréable sous le pouce.', 'Ein satter, handglasierter Becher mit angenehm geformtem Henkel.'),
    details: L(['350 ml', 'Reactive glaze, each one differs'], ['350 ml', 'Esmalte reactivo: cada pieza es distinta'], ['350 ml', 'Émail réactif : chaque pièce est unique'], ['350 ml', 'Reaktivglasur, jedes Stück ein Unikat']),
    material: L('Stoneware', 'Gres', 'Grès', 'Steinzeug'),
    care: L('Dishwasher and microwave safe.', 'Apta para lavavajillas y microondas.', 'Compatible lave-vaisselle et micro-ondes.', 'Spülmaschinen- und mikrowellengeeignet.'),
  },
  {
    id: 'p3', slug: 'fig-candle', kind: 'object', category: 'candles', price: 32, badge: 'low',
    colors: [color('clay')], sizes: null, stock: 3, rating: 4.7, reviewCount: 98, featured: true, added: '2026-10-11',
    name: L('Fig Leaf Soy Candle', 'Vela de soja hoja de higuera', 'Bougie de soja feuille de figuier', 'Sojakerze Feigenblatt'),
    description: L('Green fig, cedar and a little smoke, poured into a reusable vessel.', 'Higo verde, cedro y un toque ahumado en un vaso reutilizable.', 'Figue verte, cèdre et une pointe fumée, dans un récipient réutilisable.', 'Grüne Feige, Zeder und ein Hauch Rauch im wiederverwendbaren Gefäß.'),
    details: L(['220 g, about 45 hours', 'Cotton wick'], ['220 g, unas 45 horas', 'Mecha de algodón'], ['220 g, environ 45 heures', 'Mèche en coton'], ['220 g, ca. 45 Stunden', 'Baumwolldocht']),
    material: L('Soy wax, cotton, ceramic', 'Cera de soja, algodón, cerámica', 'Cire de soja, coton, céramique', 'Sojawachs, Baumwolle, Keramik'),
    care: L('Trim the wick to 5 mm before each burn.', 'Recorta la mecha a 5 mm antes de encender.', 'Coupez la mèche à 5 mm avant chaque allumage.', 'Docht vor jedem Anzünden auf 5 mm kürzen.'),
  },
  {
    id: 'p4', slug: 'canvas-tote', kind: 'object', category: 'bags', price: 28, badge: null,
    colors: [color('natural'), color('ink')], sizes: null, stock: 0, rating: 4.6, reviewCount: 74, featured: false, added: '2026-07-18',
    name: L('Heavy Canvas Tote', 'Bolsa de lona gruesa', 'Tote bag en toile épaisse', 'Schwere Canvas-Tasche'),
    description: L('A structured everyday tote with a flat base and long handles.', 'Bolsa diaria con estructura, base plana y asas largas.', 'Un cabas structuré pour tous les jours, fond plat et anses longues.', 'Formstabile Alltagstasche mit flachem Boden und langen Henkeln.'),
    details: L(['18 L', 'Inner pocket'], ['18 L', 'Bolsillo interior'], ['18 L', 'Poche intérieure'], ['18 L', 'Innentasche']),
    material: L('Organic cotton canvas', 'Lona de algodón orgánico', 'Toile de coton biologique', 'Canvas aus Bio-Baumwolle'),
    care: L('Spot clean.', 'Limpiar solo las manchas.', 'Détacher localement.', 'Nur punktuell reinigen.'),
  },
  {
    id: 'p5', slug: 'riso-print', kind: 'object', category: 'prints', price: 36, badge: 'new',
    colors: [color('cobalt')], sizes: null, stock: 20, rating: 4.5, reviewCount: 41, featured: false, added: '2026-11-28',
    name: L('Casbah Light Riso Print', 'Lámina riso «Luz de la casba»', 'Affiche riso « Lumière de la Casbah »', 'Risografie „Licht der Kasbah“'),
    description: L('A two-colour risograph study of afternoon shadows, numbered by hand.', 'Estudio en risografía a dos tintas de las sombras de la tarde, numerado a mano.', 'Étude en risographie bicolore des ombres d’après-midi, numérotée à la main.', 'Zweifarbige Risografie von Nachmittagsschatten, handnummeriert.'),
    details: L(['A3, unframed', 'Edition of 150'], ['A3, sin marco', 'Edición de 150'], ['A3, sans cadre', 'Édition de 150'], ['A3, ungerahmt', 'Auflage 150']),
    material: L('Uncoated 270 gsm paper', 'Papel sin estucar de 270 g', 'Papier non couché 270 g', 'Ungestrichenes Papier, 270 g'),
    care: L('Keep out of direct sunlight.', 'Evitar la luz solar directa.', 'Éviter la lumière directe du soleil.', 'Vor direkter Sonne schützen.'),
  },
  {
    id: 'p6', slug: 'bud-vase', kind: 'object', category: 'ceramics', price: 44, badge: null,
    colors: [color('clay'), color('oat')], sizes: null, stock: 9, rating: 4.8, reviewCount: 57, featured: false, added: '2026-08-05',
    name: L('Ridge Bud Vase', 'Florero acanalado', 'Soliflore côtelé', 'Gerillte Knospenvase'),
    description: L('A small ribbed vase made for a single stem.', 'Un pequeño florero estriado para un solo tallo.', 'Un petit vase côtelé, parfait pour une seule tige.', 'Kleine gerippte Vase für einen einzelnen Stiel.'),
    details: L(['14 cm tall', 'Glazed inside'], ['14 cm de alto', 'Esmaltado por dentro'], ['14 cm de haut', 'Intérieur émaillé'], ['14 cm hoch', 'Innen glasiert']),
    material: L('Terracotta stoneware', 'Gres de terracota', 'Grès terracotta', 'Terrakotta-Steinzeug'),
    care: L('Wipe with a soft cloth.', 'Limpiar con un paño suave.', 'Essuyer avec un chiffon doux.', 'Mit weichem Tuch abwischen.'),
  },
];
