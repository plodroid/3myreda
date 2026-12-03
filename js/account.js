'use strict';
/* ============================================================
   ACCOUNT — a pretend sign-in for the demo. Any email + password
   (or the Google button) "works". Nothing leaves the browser and
   the password is never stored.
   ============================================================ */
const auth = { mode: 'in', busy: false, errors: {}, data: {} };
const nameFromEmail = (e) => e.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim() || 'Friend';

function authField(n, type, ac) {
  const err = auth.errors[n];
  return `<div class="field"><label for="a-${n}">${t(n)}</label><input id="a-${n}" name="${n}" type="${type}" autocomplete="${ac}" data-auth value="${n === 'password' ? '' : esc(auth.data[n])}" ${err ? `aria-invalid="true" aria-describedby="ae-${n}"` : ''}>${err ? `<p class="error" id="ae-${n}">${t(err)}</p>` : ''}</div>`;
}
function renderAuth() {
  const u = Store.state.user;
  if (u) {
    const orders = Store.state.orders;
    morph($('#auth'), `${dialogHead('auth-title', t('account'))}<div class="sheet__body account">
      <div class="account__who"><span class="avatar avatar--lg">${esc(u.name[0].toUpperCase())}</span><div><b>${esc(u.name)}</b><p class="muted">${esc(u.email)}${u.google ? ' · Google' : ''}</p></div></div>
      <h3>${t('orders')}</h3>
      ${orders.length ? `<ul class="orders">${orders.map((o) => `<li data-key="${esc(o.number)}"><div><b>${esc(o.number)}</b><p class="muted">${new Intl.DateTimeFormat(L().locale, { dateStyle: 'medium' }).format(o.at)} · ${t('items', { n: num(o.lines.reduce((n, l) => n + l.qty, 0)) })}</p></div><b>${money(o.totals.total)}</b></li>`).join('')}</ul>` : `<p class="muted">${t('noOrders')}</p>`}
      <button type="button" class="btn btn--ghost btn--wide" data-a="sign-out">${t('signOut')}</button></div>`);
    return;
  }
  const up = auth.mode === 'up';
  morph($('#auth'), `${dialogHead('auth-title', up ? t('joinTitle') : t('welcome'))}<div class="sheet__body auth">
    <p class="muted">${up ? t('joinSub') : t('welcomeSub')}</p>
    <button type="button" class="btn btn--google btn--wide" data-a="google" ${auth.busy ? 'disabled' : ''}>${GOOGLE_G}${t('google')}</button>
    <p class="divider"><span>${t('or')}</span></p>
    <form data-form="auth" novalidate>${up ? authField('name', 'text', 'name') : ''}${authField('email', 'email', 'email')}${authField('password', 'password', up ? 'new-password' : 'current-password')}
      <button class="btn btn--wide" ${auth.busy ? 'disabled aria-busy="true"' : ''}>${auth.busy ? `<span class="spinner"></span>` : ''}${up ? t('signUp') : t('signIn')}</button></form>
    <p class="center">${up ? t('haveAccount') : t('noAccount')} <button type="button" class="linkbtn" data-a="auth-mode">${up ? t('signIn') : t('signUp')}</button></p>
    <p class="note">${icon('lock')}${t('fakeAuth')}</p></div>`);
}
ACTIONS.account = () => { auth.errors = {}; renderAuth(); openDialog('auth'); };
ACTIONS['auth-mode'] = () => { auth.mode = auth.mode === 'in' ? 'up' : 'in'; auth.errors = {}; renderAuth(); $('#auth input')?.focus(); };
function signIn(user) {
  auth.busy = true; renderAuth();
  setTimeout(() => {
    auth.busy = false; auth.data = {};
    Store.state.user = user;
    Store.commit();
    renderHeader(); renderAuth();
    toast(`${t('gotIt')} · ${user.name}`);
  }, 900);
}
ACTIONS.google = () => signIn({ name: auth.data.name || 'Demo User', email: auth.data.email || 'demo.user@gmail.com', google: true });
ACTIONS['sign-out'] = () => { Store.state.user = null; Store.commit(); renderHeader(); $('#auth').close(); };
function submitAuth(form) {
  const fields = [...(auth.mode === 'up' ? ['name'] : []), 'email', 'password'];
  const values = Object.fromEntries(fields.map((n) => [n, form.elements[n].value.trim()]));
  auth.errors = Object.fromEntries(fields.map((n) => [n, validateField(n, values[n])]).filter(([, e]) => e));
  auth.data = { name: values.name, email: values.email };
  if (Object.keys(auth.errors).length) { renderAuth(); $(`#a-${Object.keys(auth.errors)[0]}`).focus(); return; }
  signIn({ name: values.name || nameFromEmail(values.email), email: values.email });
}
