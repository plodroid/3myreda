// Flat drawings for products that have no photo yet (phone case, earpods case, pendant, light sign).
// The personalisation text is drawn onto the product: that is the live preview.

const lum = (hex) => {
  const n = parseInt((hex || '#000').slice(1), 16)
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const ink = (c) => (lum(c) > 0.55 ? '#1d1d1f' : '#f5f5f7')
const shade = (c) => (lum(c) > 0.55 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)')
const F = { fontFamily: 'system-ui, -apple-system, "SF Pro Display", sans-serif', fontWeight: 700 }

function fit(t, max) {
  const s = (t || '').trim()
  return s.length > max ? s.slice(0, max - 1) + '…' : s
}
const size = (t, base, per) => Math.max(10, base - Math.max(0, (t || '').length - 4) * per)

export default function Art({ type, colour = '#1d1d1f', text = '', className }) {
  const c = colour, k = ink(c), sh = shade(c)
  const t = fit(text, 18)
  const body = {
    phonecase: (
      <>
        <rect x="120" y="40" width="160" height="320" rx="34" fill={c} />
        <rect x="136" y="56" width="62" height="70" rx="18" fill={sh} />
        <circle cx="154" cy="76" r="11" fill={k} fillOpacity=".55" /><circle cx="180" cy="106" r="11" fill={k} fillOpacity=".55" />
        <text transform="translate(200 230) rotate(-90)" textAnchor="middle" fontSize={size(t, 30, 1.5)} fill={k} style={F}>{t}</text>
      </>
    ),
    earpods: (
      <>
        <rect x="110" y="120" width="180" height="160" rx="60" fill={c} />
        <path d="M112 180 L288 180" stroke={sh} strokeWidth="5" />
        <rect x="188" y="186" width="24" height="6" rx="3" fill={k} fillOpacity=".3" />
        <text x="200" y="245" textAnchor="middle" fontSize={size(fit(text, 4), 34, 3)} fill={k} style={F}>{fit(text, 4)}</text>
      </>
    ),
    pendant: (
      <>
        <path d="M110 40 Q200 230 290 40" fill="none" stroke={c} strokeWidth="5" strokeDasharray="10 5" />
        <circle cx="200" cy="200" r="12" fill="none" stroke={c} strokeWidth="6" />
        <circle cx="200" cy="285" r="85" fill={c} />
        <circle cx="200" cy="285" r="72" fill="none" stroke="rgba(0,0,0,.12)" strokeWidth="2" />
        <text x="200" y="295" textAnchor="middle" fontSize={size(t, 30, 2)} fill="rgba(0,0,0,.45)" style={{ ...F, fontWeight: 600 }}>{t}</text>
      </>
    ),
    acrylic: (
      <>
        <rect x="80" y="50" width="240" height="250" rx="6" fill="#fff" fillOpacity=".35" stroke="#fff" strokeWidth="4" />
        <text x="200" y="190" textAnchor="middle" fontSize={size(t, 42, 2.5)} fill={c} style={{ ...F, filter: 'drop-shadow(0 0 10px ' + c + ')' }}>{t}</text>
        <rect x="70" y="300" width="260" height="50" rx="8" fill="#a0785a" />
        <rect x="70" y="300" width="260" height="10" fill={c} fillOpacity=".6" />
      </>
    ),
  }[type]

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={`${type} drawing${t ? ` with “${t}”` : ''}`}>
      {body}
    </svg>
  )
}
