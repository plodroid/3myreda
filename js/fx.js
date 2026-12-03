'use strict';
/* ============================================================
   ANIMATIONS — particles, fly-to-cart, reveal, countdown,
   carousel, lucky wheel. All respect prefers-reduced-motion.
   ============================================================ */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

function particle(art, from, frames, options) {
  const el = new Image();
  el.src = `assets/deco/${art}.webp`;
  el.alt = '';
  el.style.cssText = `left:${from.x}px;top:${from.y}px;width:${from.size}px`;
  $('#fx').append(el);
  el.animate(frames, { fill: 'both', ...options }).finished.finally(() => el.remove());
}
/* Re-show the layer so particles sit above open dialogs (top layer). */
function lift() {
  const fx = $('#fx');
  if (!fx.showPopover) return;
  if (fx.matches(':popover-open')) fx.hidePopover();
  fx.showPopover();
}
function burst(x, y, art = 'coin', n = 10) {
  if (calm()) return;
  lift();
  for (let i = 0; i < n; i++) {
    const dx = rnd(-90, 90), dy = rnd(-130, -30);
    particle(art, { x: x - 14, y: y - 14, size: rnd(18, 34) }, [
      { transform: 'translate(0,0) scale(.5)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(1) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 1.3}px,${dy + 150}px) scale(.8) rotate(${rnd(-200, 200)}deg)`, opacity: 0 },
    ], { duration: rnd(600, 950), easing: 'cubic-bezier(.2,.7,.4,1)' });
  }
}
function rain(n = 28) {
  if (calm()) return;
  lift();
  const arts = ['coin', 'sparkles', 'wrapped_gift', 'sparkles', 'coin'];
  for (let i = 0; i < n; i++) {
    particle(arts[i % arts.length], { x: rnd(0, innerWidth - 30), y: -60, size: rnd(20, 42) }, [
      { transform: 'translateY(0) rotate(0)' },
      { transform: `translate(${rnd(-60, 60)}px,${innerHeight + 120}px) rotate(${rnd(-360, 360)}deg)` },
    ], { duration: rnd(1500, 2800), delay: rnd(0, 700), easing: 'cubic-bezier(.4,.1,.8,1)' });
  }
}
function flyToCart(source) {
  const target = $$('[data-nav="cart"]').find((b) => b.offsetParent);
  if (!target) return;
  if (!calm() && source) {
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    const ghost = source.cloneNode();
    ghost.removeAttribute('class');
    ghost.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:cover;border-radius:18px`;
    $('#fx').append(ghost);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    ghost.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * 0.4}px,${dy * 0.4 - 100}px) scale(.45) rotate(8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(.06) rotate(30deg)`, opacity: 0.4 },
    ], { duration: 750, easing: 'cubic-bezier(.45,0,.3,1)' }).finished.finally(() => { ghost.remove(); replay(target, 'shake'); });
  } else replay(target, 'shake');
}

/* ── Scroll reveal ── */
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -5% 0px' });
const reveal = () => $$('.reveal:not(.in)').forEach((el) => seen.observe(el));

/* ── Countdown to local midnight (demo sale clock) ── */
function tick() {
  const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.floor((end - now) / 1000);
  const parts = [s / 3600, (s / 60) % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0'));
  $$('[data-cd]').forEach((cd) => {
    if (cd.children.length !== 3) cd.innerHTML = '<b></b><b></b><b></b>';
    parts.forEach((v, i) => { const b = cd.children[i]; if (b.textContent !== v) { b.textContent = v; replay(b, 'flip'); } });
  });
}
setInterval(tick, 1000);

/* ── Hero carousel ── */
let slide = 0;
function showSlide(i) {
  const track = $('.hero__track');
  if (!track) return;
  slide = (i + track.children.length) % track.children.length;
  track.style.translate = `${(document.dir === 'rtl' ? 100 : -100) * slide}% 0`;
  [...track.children].forEach((c, n) => { c.inert = n !== slide; });
  $$('.dots button').forEach((b, n) => b.setAttribute('aria-current', n === slide));
}
ACTIONS.slide = (el) => showSlide(+el.dataset.i);
setInterval(() => { const h = $('.hero'); if (h && !calm() && !h.matches(':hover, :focus-within') && !document.hidden) showSlide(slide + 1); }, 4500);

/* ── Lucky wheel ── */
const WHEEL = ['BF30', 'DEMO10', 'FREESHIP', 'BF30', 'DEMO10', 'FREESHIP'];
const prizeLabel = (c) => (CONFIG.promoCodes[c].percent ? `-${CONFIG.promoCodes[c].percent}%` : t('free'));
let spinning = false;
function renderSpin() {
  const won = Store.state.prize;
  swap($('#spin'), `${dialogHead('spin-title', t('spinTitle'))}<div class="wheelbox__body">
    <div class="wheel"><span class="wheel__pin"></span><div class="wheel__disc" id="disc" style="rotate:${won ? -(WHEEL.indexOf(won) * 60 + 30) : 0}deg">${WHEEL.map((c, i) => `<span style="--a:${i * 60 + 30}deg">${prizeLabel(c)}</span>`).join('')}</div>${deco('wrapped_gift', 'wheel__hub')}</div>
    <p aria-live="polite" id="spin-msg">${won ? t('won', { c: `${won} (${prizeLabel(won)})` }) : t('spinHint')}</p>
    <button type="button" class="btn btn--big" data-a="${won ? 'close' : 'spin'}" data-k="spin-go">${won ? t('keep') : t('spin')}</button></div>`);
}
ACTIONS['open-spin'] = () => { renderSpin(); openDialog('spin'); };
ACTIONS.spin = (el) => {
  if (spinning || Store.state.prize) return;
  spinning = true; el.disabled = true;
  const i = Math.floor(Math.random() * WHEEL.length);
  const end = 360 * 5 - (i * 60 + 30);
  const anim = $('#disc').animate([{ rotate: '0deg' }, { rotate: `${end}deg` }], { duration: calm() ? 1 : 4200, easing: 'cubic-bezier(.12,.75,.12,1)', fill: 'forwards' });
  anim.finished.then(() => {
    spinning = false;
    Object.assign(Store.state, { prize: WHEEL[i], promo: WHEEL[i] });
    Store.commit();
    renderSpin();
    rain(36);
  });
};
