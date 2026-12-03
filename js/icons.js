'use strict';
/* ============================================================
   ICONS — hand-drawn 24px line icons, flags and the logo (all SVG)
   ============================================================ */
const PATHS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10C19.5 15.6 12 20 12 20Z"/>',
  bag: '<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  chat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.5 3.5v-3.5h-.5a2 2 0 0 1-2-2z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" stroke-width="2.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  star: '<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.9-3.8 5.4-.8z"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  prev: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  truck: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
  returns: '<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="m8 5-4 4 4 4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  share: '<path d="M12 15V4m-4 4 4-4 4 4"/><path d="M6 12v6.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V12"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  upload: '<path d="M12 16V5m-4 4 4-4 4 4"/><path d="M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 5-4.5 4 3.5 2.5-2 3.5 3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M4 4l16 16M9.9 6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.4 3.2M6.2 7.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-1"/>',
  studio: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  send: '<path d="M5 12h12M12 6l6 6-6 6"/>',
  tag: '<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4a12 12 0 0 1 0 16M12 4a12 12 0 0 0 0 16"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  cloud: '<path d="M7.5 18.5a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17.6 9 4.8 4.8 0 0 1 17 18.5z"/>',
  device: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  sparkle: '<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5z"/><path d="M18.5 15.5c.2 1.5.8 2.1 2.3 2.3-1.5.2-2.1.8-2.3 2.3-.2-1.5-.8-2.1-2.3-2.3 1.5-.2 2.1-.8 2.3-2.3z"/>',
  // categories
  all: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  fashion: '<path d="M9 4.5 4 7l1.8 4 2.2-1V20h8V10l2.2 1L20 7l-5-2.5a3 3 0 0 1-6 0z"/>',
  tech: '<path d="M4.5 14v-1.5a7.5 7.5 0 0 1 15 0V14"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
  home: '<path d="M4 11 12 4.5l8 6.5"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  outdoor: '<path d="m2.5 19.5 6.5-11 4 6.5 2.5-3.5 6 8z"/><circle cx="17" cy="6" r="1.8"/>',
};
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n] || ''}</svg>`;

/* The logo: a "D" that is also a price tag. */
const logo = () => `<svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 5h9a11 11 0 0 1 0 22H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z" fill="currentColor"/><circle cx="12" cy="16" r="2.6" class="logo__hole"/></svg>`;

const GOOGLE_G = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4 5.6-4z"/></svg>';

/* ── Flags (simplified, 3:2) ── */
const star5 = (cx, cy, r, rot = 0) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2 + rot, rr = i % 2 ? r * 0.4 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
};
const bands = (cols, vertical = false) => cols.map((c, i) => (vertical
  ? `<rect x="${(30 / cols.length) * i}" width="${30 / cols.length + 0.1}" height="20" fill="${c}"/>`
  : `<rect y="${(20 / cols.length) * i}" width="30" height="${20 / cols.length + 0.1}" fill="${c}"/>`)).join('');
const FLAGS = {
  gb: '<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0 0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0 0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3.4"/>',
  us: `${bands(['#B22234', '#fff', '#B22234', '#fff', '#B22234', '#fff', '#B22234', '#fff', '#B22234', '#fff', '#B22234', '#fff', '#B22234'])}<rect width="13" height="10.8" fill="#3C3B6E"/><g fill="#fff">${[2, 5, 8, 11].flatMap((x) => [2, 5, 8].map((y) => `<circle cx="${x}" cy="${y + 0.2}" r=".75"/>`)).join('')}</g>`,
  cn: `<rect width="30" height="20" fill="#DE2910"/><g fill="#FFDE00">${star5(5.5, 5.5, 3.2)}${star5(10.5, 2.4, 1)}${star5(12.4, 4.6, 1)}${star5(12.4, 7.6, 1)}${star5(10.5, 9.6, 1)}</g>`,
  id: bands(['#CE1126', '#fff']),
  my: `${bands(['#CC0001', '#fff', '#CC0001', '#fff', '#CC0001', '#fff', '#CC0001', '#fff', '#CC0001', '#fff', '#CC0001', '#fff', '#CC0001', '#fff'])}<rect width="15" height="11.4" fill="#010066"/><circle cx="6" cy="5.7" r="3.6" fill="#FFCC00"/><circle cx="7.1" cy="5.7" r="3" fill="#010066"/><g fill="#FFCC00">${star5(11.2, 5.7, 2.3)}</g>`,
  jp: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>',
  kr: '<rect width="30" height="20" fill="#fff"/><path d="M10 10a5 5 0 0 1 10 0z" fill="#CD2E3A" transform="rotate(34 15 10)"/><path d="M10 10a5 5 0 0 0 10 0z" fill="#0047A0" transform="rotate(34 15 10)"/><g stroke="#000" stroke-width="1.1"><path d="M4.4 4.2l2.6-1.8M5 5.1l2.6-1.8M5.6 6l2.6-1.8M21.8 13.9l2.6 1.8M21.2 14.8l2.6 1.8M20.6 15.7l2.6 1.8M4.4 15.8l2.6 1.8M22.8 2.4l2.6 1.8M5.6 14l2.6 1.8M21.6 4.2l2.6 1.8"/></g>',
  vn: `<rect width="30" height="20" fill="#DA251D"/><g fill="#FFFF00">${star5(15, 10.4, 5.6)}</g>`,
  th: bands(['#A51931', '#F4F5F8', '#2D2A4A', '#2D2A4A', '#F4F5F8', '#A51931']),
  in: `${bands(['#FF9933', '#fff', '#138808'])}<circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" stroke-width=".7"/><circle cx="15" cy="10" r=".6" fill="#000080"/>`,
  dz: `<rect width="15" height="20" fill="#006233"/><rect x="15" width="15" height="20" fill="#fff"/><path d="M19.61 7.16A5 5 0 1 0 19.61 12.84 4 4 0 1 1 19.61 7.16Z" fill="#D21034"/><g fill="#D21034">${star5(18.4, 10, 2.2, -Math.PI / 2)}</g>`,
  es: `${bands(['#AA151B', '#F1BF00', '#F1BF00', '#AA151B'])}`,
  fr: bands(['#002395', '#fff', '#ED2939'], true),
  de: bands(['#000', '#DD0000', '#FFCE00']),
  br: '<rect width="30" height="20" fill="#009C3B"/><path d="M15 2.5 27 10 15 17.5 3 10z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.3" fill="#002776"/><path d="M10.9 9.2a9 9 0 0 1 8.3 1.8" stroke="#fff" stroke-width=".7" fill="none"/>',
};
const flag = (code) => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><clipPath id="fc-${code}"><rect width="30" height="20" rx="3"/></clipPath><g clip-path="url(#fc-${code})">${FLAGS[code] || ''}</g></svg>`;
