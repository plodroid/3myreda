'use strict';
/* ============================================================
   ASSISTANT — a free, offline shop helper. No AI API: it matches
   keywords (in every shop language) and searches the live catalog,
   then suggests what to ask next.
   ============================================================ */
const INTENTS = {
  add: 'add put 加入 加 tambah masukkan 追加 담아 추가 them เพิ่ม जोड़ أضف añade agrega ajoute füge adicione',
  cart: 'cart basket 购物车 keranjang troli カート 장바구니 gio hang ตะกร้า कार्ट سلة carrito panier warenkorb carrinho',
  coupon: 'coupon code voucher 优惠码 优惠券 kupon kode kod クーポン 쿠폰 ma giam คูปอง โค้ด कूपन كوبون كود cupon codigo gutschein cupom',
  ship: 'ship shipping delivery deliver 配送 运费 快递 kirim pengiriman ongkir penghantaran 送料 배송 giao hang จัดส่ง शिपिंग डिलीवरी شحن توصيل envio entrega livraison versand lieferung frete',
  returns: 'return refund exchange 退货 退款 retur pengembalian pulangkan 返品 반품 doi tra คืนสินค้า वापसी रिफंड إرجاع استرجاع devolu rembours retour ruckgabe erstattung',
  pay: 'pay payment card checkout visa 付款 支付 bayar pembayaran 支払 결제 thanh toan ชำระ भुगतान دفع pago pagar paiement payer zahlung bezahlen pagamento',
  deals: 'deal deals sale discount promo offer black friday 优惠 特价 折扣 diskon tawaran jualan セール 割引 특가 세일 할인 giam gia uu dai ลดราคา ดีล सेल डील عرض عروض تخفيض oferta rebaja descuento solde offre angebot rabatt promocao',
  gift: 'gift present birthday 礼物 hadiah ギフト プレゼント 선물 qua tang ของขวัญ गिफ्ट उपहार هدية regalo cadeau geschenk presente',
  cheap: 'cheap budget under less below affordable 便宜 以下 murah bawah 安い 저렴 이하 re duoi ถูก ต่ำกว่า सस्ता कम رخيص أقل barato menos moins gunstig unter abaixo',
  popular: 'popular best trending recommend bestseller top 热门 推荐 populer laris 人気 おすすめ 인기 추천 pho bien ยอดนิยม लोकप्रिय شائع رائج populaire beliebt',
  greet: 'hi hello hey salam salut bonjour hola hallo ola oi halo hai 你好 こんにちは 안녕 xin chao สวัสดี नमस्ते مرحبا',
};
const CHIPS = ['deals', 'popular', 'cheap', 'gift', 'ship', 'returns', 'coupon', 'pay', 'cart'];
const CHEAP_USD = 25;
const chipLabel = (k) => t(`q${k[0].toUpperCase()}${k.slice(1)}`, { a: money(CHEAP_USD) });

function detect(text) {
  const f = ` ${fold(text)} `;
  return Object.keys(INTENTS).filter((k) => INTENTS[k].split(' ').map(fold).some((w) => (/^[a-z]+$/.test(w) ? f.includes(` ${w}`) : f.includes(w))));
}
/** Products named in the message, in any shop language. */
function mentioned(text) {
  const f = fold(text);
  const cjk = /[぀-ヿ㐀-鿿가-힯฀-๿]/.test(f);
  return Catalog.visible().filter((p) => {
    const names = [pname(p), LANGS.en.names[p.id] || ''].map(fold);
    if (names.some((n) => n && f.includes(n))) return true;
    if (cjk) return names.some((n) => [...n].some((_, i) => i < n.length - 1 && /\S\S/.test(n.slice(i, i + 2)) && f.includes(n.slice(i, i + 2))));
    return names.some((n) => n.split(/[^\p{L}\p{N}]+/u).some((w) => w.length >= 3 && new RegExp(`\\b${w}`).test(f)));
  });
}
function amount(text) {
  const m = /(\d+(?:[.,]\d+)?)/.exec(text);
  return m ? parseFloat(m[1].replace(',', '.')) / CONFIG.currencies[currency].rate : null;
}

function answer(text, intent = null) {
  const intents = intent ? [intent] : detect(text);
  const found = intent ? [] : mentioned(text);
  const cats = intent ? [] : CATS.filter((c) => fold(text).includes(fold(cname(c))) || fold(text).includes(LANGS.en.cats[c].toLowerCase()));
  const has = (k) => intents.includes(k);
  const top = (list, n = 4) => [...list].sort(SORTS.hot).slice(0, n);
  if (has('add') && found.length) {
    const p = found[0];
    if (p.sizes?.length) return { text: t('chooseSize'), products: [p] };
    return Store.add(p.id, null, 1) ? (flyToCart(null), { text: t('aAdded', { p: pname(p) }) }) : { text: t('maxStock') };
  }
  if (has('cart')) {
    const x = Store.totals();
    return Store.count() ? { text: t('aCart', { n: num(Store.count()), a: money(x.total) }), products: Store.state.cart.map((l) => byId(l.id)), checkout: true } : { text: t('aCartEmpty') };
  }
  if (has('coupon')) return { text: t('aCoupon') };
  if (has('ship')) return { text: t('aShip', { a: money(CONFIG.freeShippingThreshold), s: money(CONFIG.shipping.standard), e: money(CONFIG.shipping.express) }) };
  if (has('returns')) return { text: t('aReturns') };
  if (has('pay')) return { text: t('aPay') };
  const max = amount(text);
  if (has('cheap') || max) {
    const limit = max || CHEAP_USD;
    const base = cats.length ? Catalog.visible().filter((p) => cats.includes(p.category)) : Catalog.visible();
    return { text: t('aCheap', { a: money(limit) }), products: top(base.filter((p) => p.price <= limit)) };
  }
  if (has('deals')) return { text: t('aDeals'), products: top(onSale()) };
  if (has('gift')) return { text: t('aGift'), products: ['instant-camera', 'bonsai', 'gold-watch', 'keyboard', 'mug'].map(byId).filter((p) => p && !p.hidden).slice(0, 4) };
  if (found.length) return { text: t('aFound'), products: found.slice(0, 4) };
  if (cats.length) return { text: t('aFound'), products: top(Catalog.visible().filter((p) => cats.includes(p.category))) };
  if (has('popular')) return { text: t('aPopular'), products: top(Catalog.visible()) };
  const hits = searchProducts(text).slice(0, 4);
  if (hits.length && text.trim().length > 2) return { text: t('aFound'), products: hits };
  if (has('greet')) return { text: t('chatHello'), chips: 4 };
  return { text: t('aUnknown'), chips: 4 };
}

/* ── UI ── */
let chatStarted = false;
const mini = (p) => `<li class="mini"><a href="#/p/${encodeURIComponent(p.id)}">${picture(p.images[0], '')}<span><b>${esc(pname(p))}</b>${price(p)}</span></a>
  ${p.sizes?.length ? '' : `<button type="button" class="iconbtn iconbtn--sm" data-a="quick" data-id="${esc(p.id)}" aria-label="${esc(`${t('add')}: ${pname(p)}`)}">${icon('plus')}</button>`}</li>`;
function chips(skip = [], n = 3) {
  const pool = CHIPS.filter((k) => !skip.includes(k));
  const pickN = pool.sort(() => Math.random() - 0.5).slice(0, n);
  return `<div class="chat__chips">${pickN.map((k) => `<button type="button" class="chip" data-a="ask" data-intent="${k}">${esc(chipLabel(k))}</button>`).join('')}</div>`;
}
function say(html, who) {
  const log = $('#chat-log');
  const el = document.createElement('div');
  el.className = `msg msg--${who}`;
  el.innerHTML = html;
  log.append(el);
  log.scrollTo({ top: log.scrollHeight, behavior: calm() ? 'instant' : 'smooth' });
  return el;
}
function botReply(res, asked) {
  const typing = say('<span class="dots"><i></i><i></i><i></i></span>', 'bot');
  setTimeout(() => {
    typing.innerHTML = `<p>${esc(res.text)}</p>${res.products?.length ? `<ul class="minis">${res.products.filter(Boolean).map(mini).join('')}</ul>` : ''}${res.checkout ? `<a class="btn btn--sm" href="#/checkout">${t('checkout')}</a>` : ''}${chips(asked ? [asked] : [], res.chips || 3)}`;
    $('#chat-log').scrollTo({ top: $('#chat-log').scrollHeight, behavior: calm() ? 'instant' : 'smooth' });
  }, calm() ? 0 : 450);
}
function renderChat() {
  morph($('#chat'), `<header class="chat__head"><span class="chat__avatar">${icon('sparkle')}</span><div><h2 id="chat-title">${t('chatTitle')}</h2><p class="muted">${CONFIG.storeName}</p></div>
    <button type="button" class="iconbtn" data-a="chat-close" aria-label="${t('close')}">${icon('close')}</button></header>
    <div id="chat-log" class="chat__log" role="log" aria-live="polite" data-static></div>
    <form class="chat__form" data-form="chat"><input name="m" placeholder="${t('chatPh')}" aria-label="${t('chatPh')}" autocomplete="off" maxlength="200"><button class="iconbtn iconbtn--fill" aria-label="${t('send')}">${icon('send')}</button></form>`);
  if (!chatStarted) { chatStarted = true; say(`<p>${esc(t('chatHello'))}</p>${chips([], 4)}`, 'bot'); }
}
ACTIONS['chat-open'] = () => {
  const c = $('#chat');
  if (c.open) { c.close(); return; }
  renderChat();
  c.show();
  $('#chat-fab').setAttribute('aria-expanded', 'true');
  $('#chat input').focus();
};
ACTIONS['chat-close'] = () => $('#chat').close();
ACTIONS.ask = (el) => {
  say(`<p>${esc(el.textContent)}</p>`, 'me');
  botReply(answer('', el.dataset.intent), el.dataset.intent);
};
function submitChat(form) {
  const text = form.m.value.trim();
  if (!text) return;
  form.m.value = '';
  say(`<p>${esc(text)}</p>`, 'me');
  botReply(answer(text));
}
