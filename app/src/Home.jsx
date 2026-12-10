import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useStore } from './store.jsx'
import { categories, machines } from './data.js'
import { Dots, Picture, ProductCard } from './Shop.jsx'
import { press, spring } from './App.jsx'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const rise = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0, duration: 0.7 } } }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
export const Reveal = ({ as = 'div', children, ...p }) => {
  const M = motion[as]
  return <M variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} {...p}>{children}</M>
}
export const Item = ({ as = 'div', ...p }) => { const M = motion[as]; return <M variants={rise} {...p} /> }

const tryOn = [
  { id: 'everyday-tee', label: 'T-shirt' },
  { id: 'pullover-hoodie', label: 'Hoodie' },
  { id: 'phone-case', label: 'Phone case' },
  { id: 'name-pendant', label: 'Pendant' },
]

export default function Home() {
  const { settings, products } = useStore()
  const featured = products.filter((p) => p.featured).slice(0, 8)
  return (
    <>
      <Hero settings={settings} products={products} />
      <Machines />
      <section className="section wrap" aria-labelledby="cats">
        <Reveal className="sec-head">
          <Item as="h2" id="cats">Shop by machine</Item>
          <Item as="p">Every piece is made after you order it, on one of three machines.</Item>
        </Reveal>
        <Reveal className="cats">
          {categories.map((c, i) => (
            <Item key={c.id}>
              <motion.a href={`#/shop/${c.id}`} className={`cat cat-${i}`} whileHover="hover" whileTap={{ scale: 0.985 }}>
                <motion.div className="cat-art" variants={{ hover: { scale: 1.06, rotate: i === 1 ? -3 : 3 } }} transition={spring}>
                  <img src={machines[i].img} alt="" loading="lazy" />
                </motion.div>
                <div className="cat-text">
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <motion.span className="cat-go" variants={{ hover: { x: 6 } }} transition={spring}>Shop {c.name.toLowerCase()} →</motion.span>
                </div>
              </motion.a>
            </Item>
          ))}
        </Reveal>
      </section>

      <section className="section wrap" aria-labelledby="pop">
        <Reveal className="sec-head row">
          <Item as="h2" id="pop">Most ordered</Item>
          <Item as="a" href="#/shop" className="link">See all {products.length} products →</Item>
        </Reveal>
        <Reveal className="grid">
          {featured.map((p) => <Item key={p.id}><ProductCard p={p} /></Item>)}
        </Reveal>
      </section>

      <section className="section bulk" aria-labelledby="bulk">
        <Reveal className="wrap bulk-inner">
          <Item as="h2" id="bulk">Ten hoodies or a hundred.</Item>
          <Item as="p">Teams, shops, schools and events get batch pricing on every product. Send your logo and a rough count.</Item>
          <Item><motion.a className="btn btn-light" href={`mailto:${settings.email}?subject=Bulk%20order`} {...press}>Ask for a bulk quote</motion.a></Item>
        </Reveal>
      </section>
    </>
  )
}

function Hero({ settings, products }) {
  const [pick, setPick] = useState(0)
  const [c, setC] = useState(0)
  const [text, setText] = useState('Your name')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const rot = useTransform(scrollYProgress, [0, 1], [0, -6])
  const it = tryOn[pick]
  const p = products.find((x) => x.id === it.id) || products[0]

  return (
    <section className="hero wrap" ref={ref}>
      <div className="hero-copy">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0, duration: 0.8 }}>
          {settings.tagline}
        </motion.h1>
        <motion.p className="lede" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0, duration: 0.8, delay: 0.08 }}>
          {settings.intro}
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0, duration: 0.8, delay: 0.16 }}>
          <motion.a className="btn" href="#/shop" {...press}>Shop everything</motion.a>
          <motion.a className="btn btn-ghost" href={`#/p/${it.id}`} {...press}>Personalise this {it.label.toLowerCase()}</motion.a>
        </motion.div>
      </div>

      <motion.div className="hero-stage" style={{ y, rotate: rot }}>
        <div className="stage-art">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={it.id} className="stage-art-in"
              initial={{ opacity: 0, scale: 0.9, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.92, rotate: 6 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}>
              <Picture p={p} c={c} text={text} eager />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="try">
          <label htmlFor="try-text">Try your words on it</label>
          <input id="try-text" value={text} maxLength={18} onChange={(e) => setText(e.target.value)} />
          <div className="chips" role="radiogroup" aria-label="Product to preview">
            {tryOn.map((t, i) => (
              <button key={t.id} role="radio" aria-checked={pick === i} onClick={() => { setPick(i); setC(0) }}>
                {pick === i && <motion.span layoutId="chip" className="chip-pill" transition={spring} />}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          {p.colours.length > 1 && <Dots p={p} c={c} setC={setC} />}
        </div>
      </motion.div>
    </section>
  )
}

// Signature move: the three machines slide past horizontally while the page scrolls (desktop only).
function Machines() {
  const root = useRef(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = root.current.querySelector('.m-track')
      const dist = () => track.scrollWidth - innerWidth
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: root.current, pin: true, scrub: 0.6, end: () => '+=' + dist(), invalidateOnRefresh: true },
      })
      root.current.querySelectorAll('.m-art').forEach((el) =>
        gsap.fromTo(el, { rotate: -8, scale: 0.9 }, { rotate: 6, scale: 1, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => '+=' + dist(), scrub: true } }))
    })
    return () => mm.revert()
  }, { scope: root })

  return (
    <section className="machines" ref={root} aria-labelledby="mach">
      <div className="m-track">
        <div className="m-intro">
          <h2 id="mach">Three machines. One workshop.</h2>
          <p>Everything in the shop comes off one of these. Scroll to meet them.</p>
        </div>
        {machines.map((m, i) => (
          <article className={`m-panel m-${i}`} key={m.id}>
            <p className="m-verb" aria-hidden="true">{m.verb}</p>
            <div className="m-art"><img src={m.img} alt={m.makes.join(', ')} loading="lazy" /></div>
            <div className="m-text">
              <h3>{m.name}</h3>
              <p>{m.text}</p>
              <p className="m-makes">{m.makes.join(', ')}</p>
              <a className="link" href={`#/shop/${m.id}`}>Shop what it makes →</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
