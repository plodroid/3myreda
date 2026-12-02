'use strict';
/* ============================================================
   UI STRINGS — flat dictionary, one row per id: [en, es, fr, de]
   To add a language: add it to CONFIG.languages, append a column
   here and a key to each L() object in data.js.
   ============================================================ */
const COLS = ['en', 'es', 'fr', 'de'];
const ROWS = {
  'a11y.skip': ['Skip to content', 'Saltar al contenido', 'Aller au contenu', 'Zum Inhalt springen'],
  'a11y.language': ['Language', 'Idioma', 'Langue', 'Sprache'],
  'a11y.search': ['Search', 'Buscar', 'Rechercher', 'Suchen'],
  'a11y.wishlist': ['Wishlist, {n} saved', 'Favoritos, {n} guardados', 'Favoris, {n} enregistrés', 'Merkliste, {n} gespeichert'],
  'a11y.cart': ['Cart, {n} in cart', 'Carrito, {n} en el carrito', 'Panier, {n} dans le panier', 'Warenkorb, {n} im Warenkorb'],
  'a11y.close': ['Close', 'Cerrar', 'Fermer', 'Schließen'],
  'a11y.decrease': ['Decrease quantity', 'Reducir cantidad', 'Diminuer la quantité', 'Menge verringern'],
  'a11y.increase': ['Increase quantity', 'Aumentar cantidad', 'Augmenter la quantité', 'Menge erhöhen'],
  'a11y.nav': ['Main', 'Principal', 'Principale', 'Hauptmenü'],
  'a11y.rating': ['Rated {r} out of 5', 'Valoración {r} de 5', 'Noté {r} sur 5', 'Bewertet mit {r} von 5'],
  'a11y.thumb': ['Show image {n}', 'Ver imagen {n}', 'Voir l’image {n}', 'Bild {n} anzeigen'],
  'alt.front': ['{name}, front view worn', '{name}, vista frontal puesta', '{name}, porté, vue de face', '{name}, getragen, Vorderansicht'],
  'alt.back': ['{name}, back view worn', '{name}, vista trasera puesta', '{name}, porté, vue de dos', '{name}, getragen, Rückansicht'],
  'alt.detail': ['{name}, flat detail shot', '{name}, detalle en plano', '{name}, détail à plat', '{name}, Detailaufnahme liegend'],
  'nav.shop': ['Shop', 'Tienda', 'Boutique', 'Shop'],
  'nav.objects': ['Objects', 'Objetos', 'Objets', 'Objekte'],
  'nav.about': ['About', 'Nosotros', 'À propos', 'Über uns'],
  'title.home': ['Clothing & objects', 'Ropa y objetos', 'Vêtements et objets', 'Kleidung & Objekte'],
  'hero.eyebrow': ['Winter edit — N°01', 'Selección de invierno — N°01', 'Sélection d’hiver — N°01', 'Winterauswahl — N°01'],
  'hero.title1': ['Quiet things,', 'Cosas serenas,', 'Des choses calmes,', 'Leise Dinge,'],
  'hero.title2': ['loud details.', 'detalles que hablan.', 'des détails francs.', 'laute Details.'],
  'hero.text': ['One statement flannel and a small shelf of objects for slow mornings.', 'Una franela con carácter y una pequeña repisa de objetos para mañanas lentas.', 'Une flanelle de caractère et une petite étagère d’objets pour les matins lents.', 'Ein Flanellhemd mit Charakter und ein kleines Regal voller Dinge für langsame Morgen.'],
  'hero.cta': ['Shop the flannel', 'Ver la franela', 'Découvrir la chemise', 'Zum Flanellhemd'],
  'hero.all': ['Browse everything', 'Ver todo', 'Tout parcourir', 'Alles ansehen'],
  'hero.back': ['The back view', 'Vista trasera', 'Vue de dos', 'Die Rückseite'],
  'cat.all': ['Everything', 'Todo', 'Tout', 'Alles'],
  'cat.label': ['Categories', 'Categorías', 'Catégories', 'Kategorien'],
  'home.featured': ['Featured', 'Destacados', 'À la une', 'Empfohlen'],
  'shop.title': ['The collection', 'La colección', 'La collection', 'Die Kollektion'],
  'objects.title': ['Objects', 'Objetos', 'Objets', 'Objekte'],
  'shop.results_one': ['{count} product', '{count} producto', '{count} produit', '{count} Produkt'],
  'shop.results_other': ['{count} products', '{count} productos', '{count} produits', '{count} Produkte'],
  'shop.empty': ['Nothing matches those filters.', 'Nada coincide con esos filtros.', 'Aucun article ne correspond à ces filtres.', 'Nichts passt zu diesen Filtern.'],
  'sort.label': ['Sort', 'Ordenar', 'Trier', 'Sortieren'],
  'sort.featured': ['Featured', 'Destacados', 'Sélection', 'Empfohlen'],
  'sort.priceUp': ['Price ↑', 'Precio ↑', 'Prix ↑', 'Preis ↑'],
  'sort.priceDown': ['Price ↓', 'Precio ↓', 'Prix ↓', 'Preis ↓'],
  'sort.newest': ['Newest', 'Novedades', 'Nouveautés', 'Neueste'],
  'sort.name': ['Name', 'Nombre', 'Nom', 'Name'],
  'filter.button': ['Filter', 'Filtrar', 'Filtrer', 'Filtern'],
  'filter.title': ['Filters', 'Filtros', 'Filtres', 'Filter'],
  'filter.price': ['Price', 'Precio', 'Prix', 'Preis'],
  'filter.min': ['Minimum price', 'Precio mínimo', 'Prix minimum', 'Mindestpreis'],
  'filter.max': ['Maximum price', 'Precio máximo', 'Prix maximum', 'Höchstpreis'],
  'filter.category': ['Category', 'Categoría', 'Catégorie', 'Kategorie'],
  'filter.size': ['Size', 'Talla', 'Taille', 'Größe'],
  'filter.color': ['Colour', 'Color', 'Couleur', 'Farbe'],
  'filter.inStock': ['In stock only', 'Solo disponibles', 'En stock uniquement', 'Nur lieferbar'],
  'filter.clear': ['Clear all', 'Borrar todo', 'Tout effacer', 'Alle löschen'],
  'filter.clearCta': ['Clear filters', 'Borrar filtros', 'Effacer les filtres', 'Filter zurücksetzen'],
  'filter.show_one': ['Show {count} result', 'Ver {count} resultado', 'Voir {count} résultat', '{count} Ergebnis anzeigen'],
  'filter.show_other': ['Show {count} results', 'Ver {count} resultados', 'Voir {count} résultats', '{count} Ergebnisse anzeigen'],
  'filter.remove': ['Remove filter {name}', 'Quitar filtro {name}', 'Retirer le filtre {name}', 'Filter {name} entfernen'],
  'product.size': ['Size', 'Talla', 'Taille', 'Größe'],
  'product.oneSize': ['One size', 'Talla única', 'Taille unique', 'Einheitsgröße'],
  'product.soldOutSize': ['{size}, sold out', '{size}, agotada', '{size}, épuisée', '{size}, ausverkauft'],
  'product.color': ['Colour', 'Color', 'Couleur', 'Farbe'],
  'product.qty': ['Quantity', 'Cantidad', 'Quantité', 'Menge'],
  'product.add': ['Add to cart', 'Añadir al carrito', 'Ajouter au panier', 'In den Warenkorb'],
  'product.soldOut': ['Sold out', 'Agotado', 'Épuisé', 'Ausverkauft'],
  'product.wishAdd': ['Add to wishlist', 'Añadir a favoritos', 'Ajouter aux favoris', 'Auf die Merkliste'],
  'product.wishRemove': ['Remove from wishlist', 'Quitar de favoritos', 'Retirer des favoris', 'Von der Merkliste entfernen'],
  'product.chooseSize': ['Please choose a size.', 'Elige una talla.', 'Veuillez choisir une taille.', 'Bitte wähle eine Größe.'],
  'product.details': ['Details', 'Detalles', 'Détails', 'Details'],
  'product.care': ['Materials & Care', 'Materiales y cuidado', 'Matières et entretien', 'Material & Pflege'],
  'product.shipping': ['Shipping & Returns', 'Envíos y devoluciones', 'Livraison et retours', 'Versand & Rückgabe'],
  'product.shippingText': ['Free shipping over {amount}, otherwise {flat}. 30-day returns. This is a demo, so nothing actually ships.', 'Envío gratis a partir de {amount}; si no, {flat}. Devoluciones en 30 días. Es una demo: no se envía nada.', 'Livraison offerte dès {amount}, sinon {flat}. Retours sous 30 jours. Ceci est une démo : rien n’est expédié.', 'Kostenloser Versand ab {amount}, sonst {flat}. 30 Tage Rückgabe. Dies ist eine Demo, es wird nichts verschickt.'],
  'product.related': ['You may also like', 'También te puede gustar', 'Vous aimerez aussi', 'Das könnte dir gefallen'],
  'product.reviews_one': ['{count} review', '{count} opinión', '{count} avis', '{count} Bewertung'],
  'product.reviews_other': ['{count} reviews', '{count} opiniones', '{count} avis', '{count} Bewertungen'],
  'product.was': ['Was {price}', 'Antes {price}', 'Avant {price}', 'Vorher {price}'],
  'cart.title': ['Your cart', 'Tu carrito', 'Votre panier', 'Dein Warenkorb'],
  'cart.items_one': ['{count} item', '{count} artículo', '{count} article', '{count} Artikel'],
  'cart.items_other': ['{count} items', '{count} artículos', '{count} articles', '{count} Artikel'],
  'cart.empty': ['Your cart is empty.', 'Tu carrito está vacío.', 'Votre panier est vide.', 'Dein Warenkorb ist leer.'],
  'cart.emptyHint': ['Good things are one click away.', 'Las cosas buenas están a un clic.', 'Les belles choses sont à un clic.', 'Schöne Dinge sind nur einen Klick entfernt.'],
  'cart.browse': ['Browse the shop', 'Ir a la tienda', 'Parcourir la boutique', 'Zum Shop'],
  'cart.remove': ['Remove', 'Eliminar', 'Retirer', 'Entfernen'],
  'cart.subtotal': ['Subtotal', 'Subtotal', 'Sous-total', 'Zwischensumme'],
  'cart.discount': ['Discount', 'Descuento', 'Remise', 'Rabatt'],
  'cart.shipping': ['Shipping', 'Envío', 'Livraison', 'Versand'],
  'cart.free': ['Free', 'Gratis', 'Offerte', 'Kostenlos'],
  'cart.total': ['Total', 'Total', 'Total', 'Gesamt'],
  'cart.toFree': ['{amount} away from free shipping', 'Te faltan {amount} para el envío gratis', 'Plus que {amount} pour la livraison offerte', 'Noch {amount} bis zum kostenlosen Versand'],
  'cart.freeUnlocked': ['Free shipping unlocked', 'Envío gratis conseguido', 'Livraison offerte débloquée', 'Kostenloser Versand freigeschaltet'],
  'cart.promo': ['Promo code', 'Código promocional', 'Code promo', 'Aktionscode'],
  'cart.apply': ['Apply', 'Aplicar', 'Appliquer', 'Einlösen'],
  'cart.promoBad': ['That code isn’t valid.', 'Ese código no es válido.', 'Ce code n’est pas valide.', 'Dieser Code ist ungültig.'],
  'cart.promoOk': ['Code {code} applied', 'Código {code} aplicado', 'Code {code} appliqué', 'Code {code} eingelöst'],
  'cart.checkout': ['Checkout', 'Finalizar compra', 'Commander', 'Zur Kasse'],
  'wish.title': ['Wishlist', 'Favoritos', 'Favoris', 'Merkliste'],
  'wish.empty': ['Nothing saved yet.', 'Aún no has guardado nada.', 'Rien d’enregistré pour l’instant.', 'Noch nichts gemerkt.'],
  'wish.emptyHint': ['Tap a heart to keep something close.', 'Toca un corazón para guardarlo.', 'Touchez un cœur pour garder un article.', 'Tippe auf ein Herz, um etwas zu merken.'],
  'wish.move': ['Move to cart', 'Pasar al carrito', 'Mettre au panier', 'In den Warenkorb legen'],
  'toast.added': ['Added: {name}', 'Añadido: {name}', 'Ajouté : {name}', 'Hinzugefügt: {name}'],
  'toast.removed': ['Removed: {name}', 'Eliminado: {name}', 'Retiré : {name}', 'Entfernt: {name}'],
  'toast.wished': ['Saved to wishlist: {name}', 'Guardado en favoritos: {name}', 'Ajouté aux favoris : {name}', 'Gemerkt: {name}'],
  'toast.unwished': ['Removed from wishlist: {name}', 'Quitado de favoritos: {name}', 'Retiré des favoris : {name}', 'Von der Merkliste entfernt: {name}'],
  'toast.max': ['No more stock available.', 'No quedan más unidades.', 'Plus de stock disponible.', 'Kein weiterer Bestand verfügbar.'],
  'toast.view': ['View cart', 'Ver carrito', 'Voir le panier', 'Warenkorb ansehen'],
  'search.title': ['Search the store', 'Buscar en la tienda', 'Rechercher dans la boutique', 'Im Shop suchen'],
  'search.placeholder': ['Type a product name…', 'Escribe el nombre de un producto…', 'Saisissez un nom de produit…', 'Produktname eingeben…'],
  'search.none': ['No products found.', 'No se encontraron productos.', 'Aucun produit trouvé.', 'Keine Produkte gefunden.'],
  'about.title': ['A small house with a short list.', 'Una casa pequeña con una lista corta.', 'Une petite maison, une courte liste.', 'Ein kleines Haus mit kurzer Liste.'],
  'about.p1': ['Maison Réda is a fictional studio that keeps its catalogue deliberately small: one garment worth talking about and a handful of objects worth keeping.', 'Maison Réda es un estudio ficticio con un catálogo deliberadamente pequeño: una prenda de la que hablar y unos pocos objetos para conservar.', 'Maison Réda est un studio fictif au catalogue volontairement réduit : une pièce dont on parle et quelques objets à garder.', 'Maison Réda ist ein fiktives Studio mit bewusst kleinem Sortiment: ein Kleidungsstück, über das man spricht, und wenige Dinge, die man behält.'],
  'about.p2': ['This site is a design showcase. No orders are processed and no payments are taken.', 'Este sitio es una muestra de diseño. No se procesan pedidos ni pagos.', 'Ce site est une démonstration de design. Aucune commande ni aucun paiement n’est traité.', 'Diese Seite ist eine Designstudie. Es werden weder Bestellungen noch Zahlungen verarbeitet.'],
  'notFound.title': ['This page wandered off.', 'Esta página se ha perdido.', 'Cette page s’est égarée.', 'Diese Seite ist verschwunden.'],
  'notFound.cta': ['Back home', 'Volver al inicio', 'Retour à l’accueil', 'Zur Startseite'],
  'footer.blurb': ['Clothing and objects, chosen slowly.', 'Ropa y objetos elegidos sin prisa.', 'Vêtements et objets choisis lentement.', 'Kleidung und Objekte, in Ruhe ausgewählt.'],
  'footer.demo': ['Demo store — no real orders are processed', 'Tienda de demostración: no se procesan pedidos reales', 'Boutique de démonstration — aucune commande réelle n’est traitée', 'Demo-Shop — es werden keine echten Bestellungen verarbeitet'],
  'checkout.title': ['Checkout', 'Finalizar compra', 'Paiement', 'Kasse'],
  'checkout.demo': ['Demo mode — payments are simulated', 'Modo demo: los pagos son simulados', 'Mode démo — les paiements sont simulés', 'Demo-Modus — Zahlungen werden simuliert'],
  'checkout.steps': ['Checkout progress', 'Progreso de la compra', 'Progression de la commande', 'Bestellfortschritt'],
  'step.contact': ['Contact', 'Contacto', 'Contact', 'Kontakt'],
  'step.shipping': ['Shipping', 'Envío', 'Livraison', 'Versand'],
  'step.payment': ['Payment', 'Pago', 'Paiement', 'Zahlung'],
  'step.review': ['Review', 'Revisión', 'Vérification', 'Prüfen'],
  'field.email': ['Email', 'Correo electrónico', 'E-mail', 'E-Mail'],
  'field.phone': ['Phone (optional)', 'Teléfono (opcional)', 'Téléphone (facultatif)', 'Telefon (optional)'],
  'field.name': ['Full name', 'Nombre completo', 'Nom complet', 'Vollständiger Name'],
  'field.address': ['Address', 'Dirección', 'Adresse', 'Adresse'],
  'field.city': ['City', 'Ciudad', 'Ville', 'Stadt'],
  'field.zip': ['Postal code', 'Código postal', 'Code postal', 'Postleitzahl'],
  'field.country': ['Country', 'País', 'Pays', 'Land'],
  'field.card': ['Card number', 'Número de tarjeta', 'Numéro de carte', 'Kartennummer'],
  'field.expiry': ['Expiry (MM/YY)', 'Caducidad (MM/AA)', 'Expiration (MM/AA)', 'Gültig bis (MM/JJ)'],
  'field.cvc': ['CVC', 'CVC', 'CVC', 'Prüfziffer (CVC)'],
  'field.cardName': ['Name on card', 'Titular de la tarjeta', 'Nom sur la carte', 'Name auf der Karte'],
  'error.required': ['This field is required.', 'Este campo es obligatorio.', 'Ce champ est obligatoire.', 'Dieses Feld ist erforderlich.'],
  'error.email': ['Enter a valid email address.', 'Introduce un correo válido.', 'Saisissez une adresse e-mail valide.', 'Gib eine gültige E-Mail-Adresse ein.'],
  'error.phone': ['Enter a valid phone number.', 'Introduce un teléfono válido.', 'Saisissez un numéro valide.', 'Gib eine gültige Telefonnummer ein.'],
  'error.zip': ['Enter a valid postal code.', 'Introduce un código postal válido.', 'Saisissez un code postal valide.', 'Gib eine gültige Postleitzahl ein.'],
  'error.card': ['That card number isn’t valid.', 'El número de tarjeta no es válido.', 'Ce numéro de carte n’est pas valide.', 'Diese Kartennummer ist ungültig.'],
  'error.expiry': ['Enter a future date as MM/YY.', 'Introduce una fecha futura (MM/AA).', 'Saisissez une date future (MM/AA).', 'Gib ein zukünftiges Datum ein (MM/JJ).'],
  'error.cvc': ['CVC must be 3 or 4 digits.', 'El CVC debe tener 3 o 4 cifras.', 'Le CVC doit comporter 3 ou 4 chiffres.', 'Die Prüfziffer hat 3 oder 4 Ziffern.'],
  'error.declined': ['Your card was declined (simulated). Try another card.', 'Tu tarjeta ha sido rechazada (simulado). Prueba con otra.', 'Votre carte a été refusée (simulation). Essayez-en une autre.', 'Deine Karte wurde abgelehnt (simuliert). Versuche eine andere.'],
  'country.DZ': ['Algeria', 'Argelia', 'Algérie', 'Algerien'],
  'country.GB': ['United Kingdom', 'Reino Unido', 'Royaume-Uni', 'Vereinigtes Königreich'],
  'country.US': ['United States', 'Estados Unidos', 'États-Unis', 'Vereinigte Staaten'],
  'country.FR': ['France', 'Francia', 'France', 'Frankreich'],
  'country.ES': ['Spain', 'España', 'Espagne', 'Spanien'],
  'country.DE': ['Germany', 'Alemania', 'Allemagne', 'Deutschland'],
  'checkout.next': ['Continue', 'Continuar', 'Continuer', 'Weiter'],
  'checkout.back': ['Back', 'Atrás', 'Retour', 'Zurück'],
  'checkout.demoCard': ['Use demo card', 'Usar tarjeta de prueba', 'Utiliser la carte de démo', 'Demokarte verwenden'],
  'checkout.declineHint': ['Use 4000 0000 0000 0002 to preview a declined payment.', 'Usa 4000 0000 0000 0002 para ver un pago rechazado.', 'Utilisez 4000 0000 0000 0002 pour voir un refus de paiement.', 'Mit 4000 0000 0000 0002 kannst du eine Ablehnung testen.'],
  'checkout.place': ['Pay {amount}', 'Pagar {amount}', 'Payer {amount}', '{amount} bezahlen'],
  'checkout.processing': ['Processing payment…', 'Procesando el pago…', 'Traitement du paiement…', 'Zahlung wird verarbeitet…'],
  'checkout.edit': ['Edit', 'Editar', 'Modifier', 'Ändern'],
  'checkout.summary': ['Order summary', 'Resumen del pedido', 'Récapitulatif', 'Bestellübersicht'],
  'checkout.cardEnding': ['Card ending {last}', 'Tarjeta terminada en {last}', 'Carte se terminant par {last}', 'Karte mit Endziffern {last}'],
  'card.holder': ['Card holder', 'Titular', 'Titulaire', 'Karteninhaber'],
  'card.expires': ['Expires', 'Caduca', 'Expire', 'Gültig bis'],
  'confirm.title': ['Thank you, {name}.', 'Gracias, {name}.', 'Merci, {name}.', 'Danke, {name}.'],
  'confirm.order': ['Order {number} · {date}', 'Pedido {number} · {date}', 'Commande {number} · {date}', 'Bestellung {number} · {date}'],
  'confirm.note': ['This was a simulation: no money moved and nothing will ship.', 'Ha sido una simulación: no se ha cobrado ni se enviará nada.', 'C’était une simulation : aucun débit, aucun envoi.', 'Das war eine Simulation: Es wurde nichts abgebucht und nichts verschickt.'],
  'confirm.cta': ['Continue shopping', 'Seguir comprando', 'Continuer mes achats', 'Weiter einkaufen'],
};

const I18N = Object.fromEntries(COLS.map((l, i) => [l, Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [k, v[i]]))]));

/* ============================================================
   ACCESSORS & FORMATTERS
   ============================================================ */
let lang = CONFIG.defaultLang;
const devMark = () => CONFIG.devMarkUntranslated || (typeof location !== 'undefined' && location.search.includes('dev'));

/** Optional hook for a future runtime translator. Default path is 100% local.
 *  ContentTranslator.setProvider((text, targetLang) => string|null)  — must be synchronous;
 *  an async service should fill a cache first, then call renderAll(). */
const ContentTranslator = { provider: null, setProvider(fn) { this.provider = fn; } };

/** Resolve a translatable field, falling back to English. */
function loc(obj, l = lang) {
  if (obj == null) return '';
  if (obj[l] != null) return obj[l];
  const translated = ContentTranslator.provider?.(obj.en, l);
  if (translated != null) return translated;
  if (devMark() && typeof obj.en === 'string') return `${obj.en} ◦`;
  return obj.en ?? '';
}

const fill = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
const t = (key, vars) => fill(I18N[lang]?.[key] ?? I18N.en[key] ?? '', vars);
const tn = (key, count, vars) =>
  t(`${key}_${new Intl.PluralRules(CONFIG.languages[lang]).select(count) === 'one' ? 'one' : 'other'}`, { count: num(count), ...vars });
const num = (n) => new Intl.NumberFormat(CONFIG.languages[lang]).format(n);
const money = (n) => new Intl.NumberFormat(CONFIG.languages[lang], { style: 'currency', currency: CONFIG.currency }).format(n);
const date = (d) => new Intl.DateTimeFormat(CONFIG.languages[lang], { dateStyle: 'long' }).format(d);
