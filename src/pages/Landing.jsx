import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, speak } from '../components/ui.jsx'
import { wordOfDay, dayNumber } from '../data/wordOfDay.js'
import PublicLayout from '../components/PublicLayout.jsx'
import { gradeLessons } from '../lib/quiz.js'
import { SECTIONS } from './Practice.jsx'
import { useGameLang, useGameText } from '../lib/gameLang.js'
import '../lexicon.css'

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1)
// Uch bosqich: nomi, sinflar, rang maydoni, chuqur fon, urg'u rangi
const BANDS = [['kids', 1, 4, '#2F7A12', '#0E3B06', '#C8FF3C'], ['mid', 5, 7, '#C2410C', '#431407', '#FFD166'], ['exam', 8, 11, '#1D4ED8', '#0B1440', '#7DE3FF']]
const bandOf = (g) => BANDS.findIndex(([, from, to]) => g >= from && g <= to)
const FONTS = ['italic 900 100px Archivo', '500 50px Archivo', '600 40px "JetBrains Mono"']
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// three.js alohida bo'lak bo'lib yuklanadi: sahifa matni undan oldin ko'rinadi
function useScene(ref, build, deps) {
  useEffect(() => {
    let off = false, dispose
    Promise.all([import('../components/lexicon3d.js'), ...FONTS.map((f) => document.fonts.load(f))])
      .then(([kit]) => { if (!off && ref.current) dispose = build(kit, ref.current) })
      .catch(() => {}) // WebGL yo'q bo'lsa sahifa 3D'siz qoladi
    return () => { off = true; dispose?.() }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function Landing() {
  const { user } = useApp()
  const L = useGameText().home
  return (
    <PublicLayout night langs>
      <div className="lx">
        <Hero />
        <Shelf />
        <Skills />
        <Games />
        <section className="lx-exams">
          <Exam to="/ielts" title="IELTS" go={user ? L.open : L.locked} locked={!user} text={L.ielts} kind="ielts" />
          <Exam to="/cefr" title="CEFR" go={user ? L.open : L.locked} locked={!user} text={L.cefr} kind="cefr" />
        </section>
        {!user && <Finale />}
      </div>
    </PublicLayout>
  )
}

function Hero() {
  const L = useGameText().home
  const lang = useGameLang()
  const [k, setK] = useState(0)
  const canvas = useRef(null), api = useRef(null), title = useRef(null)
  const w = wordOfDay(dayNumber())
  const [, , , f, f2, acc] = BANDS[k]

  useScene(canvas, ({ stage, THREE, textTexture }, el) => {
    const s = stage(el, { z: 12.5, exposure: 1.1 })
    const { scene, camera } = s
    const ink = '#14210c', paper = '#FBF8EF'
    const left = textTexture([[L.wod.toUpperCase(), 180, FONTS[2]], [w.en, 380, 'italic 900 150px Archivo'], [`/${w.ipa}/ — ${lang === 'ru' ? w.ru : w.uz}`, 540, '500 52px Archivo, sans-serif'], [w.ex, 720, '500 46px Archivo, sans-serif']], { bg: paper, fg: ink })
    const right = textTexture([['11', 430, 'italic 900 380px Archivo'], [L.grades.toUpperCase(), 700, FONTS[2]], ['A1 → B2 · IELTS · CEFR', 800, '500 50px Archivo, sans-serif']], { bg: paper, fg: ink })
    const book = new THREE.Group(); scene.add(book)
    const cover = new THREE.MeshPhysicalMaterial({ color: 0x10240a, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.2 })
    const edge = new THREE.MeshStandardMaterial({ color: 0xf3efe2 })
    const half = (tex, side) => {
      const g = new THREE.Group()
      const c = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.06), cover); c.position.set(side * 1.15, 0, -0.06)
      const pages = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3, 0.16), [edge, edge, edge, edge, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), edge])
      pages.position.set(side * 1.12, 0, 0.06); g.add(c, pages); g.rotation.y = side * -0.32; return g
    }
    book.add(half(left, -1), half(right, 1)); book.rotation.x = -0.32; book.scale.setScalar(0.85)
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.95, 0.3, 64), new THREE.MeshPhysicalMaterial({ color: 0x0c0c0c, roughness: 0.25, metalness: 0.6, clearcoat: 1 }))
    podium.position.y = -2.05; scene.add(podium)
    const ringMat = new THREE.MeshBasicMaterial({ color: BANDS[0][5] })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.84, 0.035, 16, 128), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = -1.89; scene.add(ring)
    const glow = new THREE.PointLight(BANDS[0][5], 25, 8); glow.position.set(0, -1.6, 1); scene.add(glow)
    const tiles = []
    for (let i = 0; i < 16; i++) {
      const ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(i * 7) % 26]
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshPhysicalMaterial({ map: textTexture([[ch, 265, 'italic 900 330px Archivo']], { w: 512, h: 512, fg: '#10200a' }), roughness: 0.35, clearcoat: 0.8 }))
      m.userData = { a: (i / 16) * Math.PI * 2, r: 3.6 + (i % 3) * 0.9, y: ((i % 5) - 2) * 1.1, s: 0.15 + (i % 4) * 0.05, sp: 0.2 + (i % 3) * 0.1 }
      m.scale.setScalar(0.6 + (i % 3) * 0.25); scene.add(m); tiles.push(m)
    }
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 6); scene.add(key)
    api.current = (c) => { ringMat.color.set(c); glow.color.set(c) }
    s.frame((t, p) => {
      book.rotation.y = Math.sin(t * 0.4) * 0.18 + p.sx * 0.35; book.position.y = 0.25 + Math.sin(t * 1.2) * 0.08
      tiles.forEach((m) => { const u = m.userData, a = u.a + t * u.s; m.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * u.sp * 3 + u.a) * 0.3, Math.sin(a) * u.r * 0.5 - 1); m.rotation.x = t * u.sp; m.rotation.y = t * u.sp * 1.3 })
      camera.position.x = p.sx * 0.8; camera.position.y = p.sy * 0.5; camera.lookAt(0, 0, 0)
      if (title.current) title.current.style.transform = `translateX(${-p.sx * 20}px)`
    })
    return () => { api.current = null; s.dispose() }
  }, [lang, w.en])

  useEffect(() => { api.current?.(acc) }, [acc])
  const go = (d) => setK((k + d + 3) % 3)
  const tick = `${L.grades} 1–11 ✦ ${L.wod}: ${w.en} ✦ English Practice ✦ Pick a Number ✦ Spin the Wheel ✦ IELTS ✦ CEFR ✦ `

  return (
    <section className="lx-hero" style={{ '--field': f, '--field2': f2, '--acc': acc }}>
      <div className="lx-title" aria-hidden="true" ref={title}><span>Eng</span><span>lish</span></div>
      <canvas ref={canvas} className="lx-3d" aria-hidden="true" />
      <div className="lx-grain" aria-hidden="true" />
      <div className="lx-ticker" aria-hidden="true"><div><span>{tick.repeat(3)}</span><span>{tick.repeat(3)}</span></div></div>
      <p className="lx-hud" aria-live="polite">0{k + 1} / 03 · {L.bands[BANDS[k][0]][0]}</p>
      <div className="lx-lede">
        <h1>{L.h1}</h1>
        <p>{L.lede}</p>
        <a className="lx-btn" href="#lessons">{L.rail}</a>
      </div>
      <WordOfDay />
      <div className="lx-arrows">
        <button onClick={() => go(-1)} aria-label={L.prev}><Icon name="arrow" size={20} className="rotate-180" /></button>
        <button onClick={() => go(1)} aria-label={L.next}><Icon name="arrow" size={20} /></button>
      </div>
    </section>
  )
}

// Javon: aylantirganda kamera 11 ta kitob bo'ylab yuradi, joriy sinf kitobi javondan chiqadi
function Shelf() {
  const L = useGameText().home
  const lang = useGameLang()
  const sec = useRef(null), canvas = useRef(null)
  const [i, setI] = useState(0)
  const stats = GRADES.map((g) => { const ls = gradeLessons(g); return [ls.length, ls.reduce((a, l) => a + l.words.length, 0)] })
  const b = BANDS[bandOf(i + 1)]

  useScene(canvas, ({ stage, THREE, textTexture }, el) => {
    const s = stage(el, { z: 9, fov: 34, exposure: 1.05 })
    const GAP = 1.05
    const books = GRADES.map((g, j) => {
      const [, , , base, , acc] = BANDS[bandOf(g)], h = 2.9 + ((j * 37) % 5) * 0.12
      const sp = document.createElement('canvas'); sp.width = 256; sp.height = 1024
      const x = sp.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 1024); x.fillStyle = acc; x.fillRect(0, 70, 256, 14); x.fillRect(0, 900, 256, 8)
      x.fillStyle = '#fff'; x.font = '600 30px "JetBrains Mono"'; x.textAlign = 'center'; x.fillText('ZIS', 128, 50)
      x.save(); x.translate(128, 480); x.rotate(-Math.PI / 2); x.font = 'italic 900 86px Archivo, sans-serif'; x.fillText(L.grade(g).toUpperCase(), 0, 30, 760); x.restore()
      x.font = 'italic 900 150px Archivo'; x.fillStyle = acc; x.fillText(g, 128, 860)
      const spine = new THREE.CanvasTexture(sp); spine.colorSpace = THREE.SRGBColorSpace; spine.anisotropy = 8
      const cover = textTexture([[String(g), 520, 'italic 900 420px Archivo'], [L.bands[BANDS[bandOf(g)][0]][0].toUpperCase(), 800, 'italic 900 56px Archivo, sans-serif'], [L.gradeStat(...stats[j]).toUpperCase(), 890, '600 36px "JetBrains Mono"']], { bg: base, fg: '#fff' })
      const paper = new THREE.MeshStandardMaterial({ color: 0xf3eedc, roughness: 0.9 }), side = new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.5, clearcoat: 0.6 })
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.78, h, 2.3), [new THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.5, clearcoat: 0.6 }), side, paper, paper, new THREE.MeshPhysicalMaterial({ map: spine, roughness: 0.45, clearcoat: 0.7 }), side])
      m.position.set(j * GAP, h / 2 - 1.6, 0); m.userData.h = h; s.scene.add(m); return m
    })
    const plank = new THREE.Mesh(new THREE.BoxGeometry(11 * GAP + 3, 0.22, 3), new THREE.MeshPhysicalMaterial({ color: 0x2a1a0e, roughness: 0.6, clearcoat: 0.4 }))
    plank.position.set(5 * GAP, -1.72, -0.1); s.scene.add(plank)
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 6, 8); s.scene.add(key)
    const spot = new THREE.PointLight(0xffffff, 30, 10); s.scene.add(spot)
    let camX = 0, cur = -1
    s.frame((t, p) => {
      const r = sec.current.getBoundingClientRect(), prog = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), f = prog * 10, n = Math.round(f)
      if (n !== cur) { cur = n; setI(n) }
      camX += (f * GAP - camX) * (s.still ? 1 : 0.12)
      // Telefonda kitob ekran markazida, kompyuterda chapda (o'ngda karta turadi)
      const narrow = innerWidth < 900
      s.camera.position.set(camX - 0.4 + p.sx * 0.4, 0.9 + p.sy * 0.3, narrow ? 12 : 10.5); s.camera.lookAt(camX + (narrow ? 0 : 1.3), narrow ? 0.6 : -0.3, 0)
      spot.position.set(camX, 2.5, 3)
      books.forEach((m, j) => {
        const on = j === n, lift = on ? 0.25 + Math.sin(t * 2) * 0.05 : 0
        m.position.z += ((on ? 1.5 : 0) - m.position.z) * 0.1; m.rotation.y += ((on ? -0.6 : 0) - m.rotation.y) * 0.1
        m.position.y += (m.userData.h / 2 - 1.6 + lift - m.position.y) * 0.1
      })
    })
    return () => s.dispose()
  }, [lang])

  const jump = (j) => { const el = sec.current; scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * j / 10, behavior: still() ? 'auto' : 'smooth' }) }
  return (
    <section ref={sec} id="lessons" aria-label={L.grades} className="lx-shelf">
      <div className="lx-shelf-pin" style={{ '--shelf': b[4], '--acc': b[5] }}>
        <div className="lx-shelf-bg" aria-hidden="true">{L.grades}</div>
        <canvas ref={canvas} className="lx-3d" aria-hidden="true" />
        <h2 className="lx-shelf-head">{L.grades} 1–11</h2>
        <aside className="lx-card" aria-live="polite">
          <span className="lx-mono">{L.bands[b[0]][0]}</span>
          <span className="lx-num">{String(i + 1).padStart(2, '0')}</span>
          <p className="lx-stat">{L.gradeStat(...stats[i])}</p>
          <p className="lx-cdesc">{L.bands[b[0]][1]}</p>
          <Link className="lx-btn" to={`/class/${i + 1}`}>{L.grade(i + 1)}<Icon name="arrow" size={18} /></Link>
        </aside>
        <nav className="lx-ticks" aria-label={L.rail}>
          {GRADES.map((g, j) => <Link key={g} to={`/class/${g}`} aria-label={L.grade(g)} aria-current={j === i ? 'true' : undefined} onMouseEnter={() => jump(j)} onFocus={() => jump(j)}>{g}</Link>)}
        </nav>
      </div>
    </section>
  )
}

// Ko'nikmalar: katta qiya qatorlar, sichqoncha ortidan ergashuvchi karta
function Skills() {
  const L = useGameText().home
  const list = useRef(null), peek = useRef(null)
  const [cur, setCur] = useState(null)
  useEffect(() => {
    const el = list.current, pk = peek.current
    let tx = 0, ty = 0, px = 0, py = 0, raf
    const loop = () => { px += (tx - px) * 0.18; py += (ty - py) * 0.18; pk.style.transform = `translate(${px}px,${py}px) rotate(${(tx - px) * 0.05}deg)`; raf = requestAnimationFrame(loop) }
    const move = (e) => { tx = e.clientX + 24; ty = e.clientY - 120 }
    const names = [...el.querySelectorAll('.lx-name')]
    const drift = () => {
      if (still() || innerWidth < 900) return
      const r = el.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height)
      names.forEach((n, i) => { n.style.transform = `translateX(${(i % 2 ? -1 : 1) * (p - 0.5) * 120}px)` })
    }
    el.addEventListener('pointermove', move); addEventListener('scroll', drift, { passive: true }); loop(); drift()
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); removeEventListener('scroll', drift) }
  }, [])
  return (
    <section className="lx-sec" id="practice">
      <header className="lx-head">
        <h2>English Practice</h2>
        <div><p>{L.practice}</p><Link to="/practice" className="lx-btn">{L.practiceGo}<Icon name="arrow" size={18} /></Link></div>
      </header>
      <ol className="lx-rows" ref={list} onPointerLeave={() => setCur(null)}>
        {SECTIONS.map((s, i) => (
          <li key={s.id}>
            <Link to={`/practice/${s.id}`} onPointerEnter={() => setCur(s)}>
              <span className="lx-mono">A{String(i + 1).padStart(2, '0')}</span>
              <span className="lx-name">{s.title}</span>
              <span className="lx-desc">{L.skills[s.id]}</span>
              <span className="lx-n">{L.items(s.items().length)}</span>
            </Link>
          </li>
        ))}
      </ol>
      <div className={`lx-peek ${cur ? 'on' : ''}`} ref={peek} aria-hidden="true">
        <span className="lx-mono">{cur?.title}</span><b>{cur && cur.items().length}</b>
        <span className="lx-bars">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 5) * -0.2}s` }} />)}</span>
        <span>{cur && L.skills[cur.id]}</span>
      </div>
    </section>
  )
}

// Namuna savollar va ismlar: to'liq o'yinlar /pick va /wheel sahifalarida
const QS = [[7, 'Spell the word “thorough”.'], [12, 'Past tense of “go”?'], [3, 'Opposite of “careful”?'], [18, 'Make a sentence with “because”.'], [5, 'Name three weather words.'], [20, 'What is your favourite book?']]
const NAMES = ['Aziza', 'Bekzod', 'Dilnoza', 'Jasur', 'Madina', 'Sardor']
const COLS = ['#C8FF3C', '#FFD166', '#7DE3FF', '#FF8A5B', '#ffffff', '#9BE38A']

function Games() {
  const L = useGameText().home
  const W = useGameText().wheel
  const [open, setOpen] = useState(1)
  const wheel = useRef(null), rot = useRef(0), busy = useRef(false)
  const [won, setWon] = useState('')
  const draw = () => {
    if (!wheel.current) return
    const x = wheel.current.getContext('2d'), N = NAMES.length, R = 290
    x.clearRect(0, 0, 600, 600); x.save(); x.translate(300, 300); x.rotate(rot.current)
    NAMES.forEach((n, i) => {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2
      x.fillStyle = COLS[i]; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a1); x.fill()
      x.save(); x.rotate((a0 + a1) / 2); x.fillStyle = '#0B1A06'; x.font = 'italic 900 40px Archivo'; x.textAlign = 'right'; x.fillText(n, R - 24, 14); x.restore()
    })
    x.restore(); x.fillStyle = '#0B1A06'; x.beginPath(); x.arc(300, 300, 40, 0, 7); x.fill()
  }
  useEffect(() => { document.fonts.load(FONTS[0]).then(draw) }, [])
  const spin = () => {
    if (busy.current) return
    busy.current = true; setWon('')
    const start = rot.current, end = start + Math.PI * 2 * (5 + Math.random() * 3), t0 = performance.now(), dur = still() ? 1 : 4200
    const go = (now) => {
      const k = Math.min(1, (now - t0) / dur); rot.current = start + (end - start) * (1 - Math.pow(1 - k, 4)); draw()
      if (k < 1) return requestAnimationFrame(go)
      busy.current = false
      const a = (((-Math.PI / 2 - rot.current) % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2)
      setWon(NAMES[Math.floor((a / (Math.PI * 2)) * NAMES.length)])
    }
    requestAnimationFrame(go)
  }
  return (
    <section className="lx-sec lx-games" aria-label={L.games}>
      <article className="lx-tool">
        <h2>Pick a Number</h2><p>{L.pick}</p>
        <div className="lx-flips" lang="en">
          {QS.map(([n, q], i) => (
            <button key={n} className={`lx-flip ${open === i ? 'open' : ''}`} onClick={() => setOpen(open === i ? -1 : i)} aria-pressed={open === i}>
              <span className="f">{n}</span><span className="b">{q}</span>
            </button>
          ))}
        </div>
        <Link to="/pick" className="lx-btn">{L.pickGo}<Icon name="arrow" size={18} /></Link>
      </article>
      <article className="lx-tool">
        <h2>Spin the Wheel</h2><p>{L.wheel}</p>
        <div className="lx-wheelbox">
          <button className="lx-wheel" onClick={spin} aria-label={W.spinLabel}><canvas ref={wheel} width="600" height="600" /></button>
          <p className="lx-won" aria-live="polite">{won && `${won}!`}</p>
        </div>
        <Link to="/wheel" className="lx-btn">{L.wheelGo}<Icon name="arrow" size={18} /></Link>
      </article>
    </section>
  )
}

function Exam({ to, title, text, go, locked, kind }) {
  return (
    <Link to={to} className={`lx-ex lx-${kind}`}>
      <h2>{title}</h2>
      <p>{text}</p>
      {kind === 'ielts'
        ? <span className="lx-bands" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}</span>
        : <span className="lx-ladder" aria-hidden="true">{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l, i) => <span key={l} style={{ height: `${30 + i * 14}%` }}>{l}</span>)}</span>}
      <span className="lx-btn light">{locked && <Icon name="lock" size={16} />}{go}</span>
    </Link>
  )
}

// Yakun: harf kubiklari tushib, pastda uyum bo'ladi; bosilsa yana tushadi
function Finale() {
  const L = useGameText().home
  const cv = useRef(null)
  useEffect(() => {
    const c = cv.current, x = c.getContext('2d'), sec = c.parentElement
    const tiles = []
    let W = 0, H = 0, raf, si = 0, started = false
    const size = () => { const d = Math.min(devicePixelRatio, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0) }
    const seq = 'XPSTREAKLEAGUESDUELSENGLISHZIS'
    const drop = (at) => { const s = 40 + Math.random() * 26; tiles.push({ x: at ?? Math.random() * (W - s), y: -s - Math.random() * 200, s, vx: (Math.random() - 0.5) * 2, vy: 0, r: (Math.random() - 0.5) * 0.6, ch: seq[si % seq.length], c: COLS[si++ % COLS.length] }) }
    const step = () => {
      x.clearRect(0, 0, W, H)
      for (const t of tiles) { t.vy += 0.5; t.x += t.vx; t.y += t.vy; t.vx *= 0.99; if (t.y + t.s > H) { t.y = H - t.s; t.vy *= -0.25; t.vx *= 0.8; t.r *= 0.8 } if (t.x < 0) { t.x = 0; t.vx *= -0.5 } if (t.x + t.s > W) { t.x = W - t.s; t.vx *= -0.5 } }
      for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) {
        const a = tiles[i], b = tiles[j], ox = Math.min(a.x + a.s, b.x + b.s) - Math.max(a.x, b.x), oy = Math.min(a.y + a.s, b.y + b.s) - Math.max(a.y, b.y)
        if (ox > 0 && oy > 0) {
          if (oy < ox) { const up = a.y < b.y ? a : b, dn = up === a ? b : a; up.y -= oy; up.vy = Math.min(up.vy, dn.vy); up.r *= 0.9 }
          else { const l = a.x < b.x ? a : b, r = l === a ? b : a; l.x -= ox / 2; r.x += ox / 2; l.vx *= -0.3; r.vx *= -0.3 }
        }
      }
      if (tiles.length > 160) tiles.splice(0, tiles.length - 160)
      for (const t of tiles) {
        x.save(); x.translate(t.x + t.s / 2, t.y + t.s / 2); x.rotate(t.r); x.fillStyle = t.c; x.beginPath(); x.roundRect(-t.s / 2, -t.s / 2, t.s, t.s, 8); x.fill()
        x.fillStyle = '#0B1A06'; x.font = `italic 900 ${t.s * 0.62}px Archivo`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.ch, 0, 2); x.restore()
      }
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (!e.isIntersecting) return
      if (!started) { started = true; for (let i = 0; i < 40; i++) setTimeout(() => drop(), still() ? 0 : i * 90) }
      step()
    })
    const click = (e) => { if (e.target.closest('a')) return; const b = c.getBoundingClientRect(); for (let i = 0; i < 6; i++) drop(e.clientX - b.left - 25 + (Math.random() - 0.5) * 80) }
    size(); addEventListener('resize', size); io.observe(c); sec.addEventListener('click', click)
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); sec.removeEventListener('click', click) }
  }, [])
  return (
    <section className="lx-finale">
      <canvas ref={cv} aria-hidden="true" />
      <div>
        <h2>{L.more}</h2>
        <p>{L.moreText}</p>
        <Link to="/login" className="lx-btn">{L.moreGo}</Link>
      </div>
    </section>
  )
}

// Kun so'zi: har kuni yangi so'z; strelkalar bilan oldingi kunlarni ko'rish mumkin (kelajakdagilarini emas)
function WordOfDay() {
  const L = useGameText().home
  const ru = useGameLang() === 'ru' // inglizcha tanlansa ham tarjima o'zbekcha qoladi: o'quvchi ma'nosini bilsin
  const today = dayNumber()
  const [day, setDay] = useState(today)
  const w = wordOfDay(day)
  return (
    <article aria-label={L.wod} className="lx-wod">
      <header>
        <span>{L.wod}</span>
        <button onClick={() => setDay(day - 1)} aria-label={L.prev}><Icon name="arrow" size={18} className="rotate-180" /></button>
        <span aria-live="polite">{day === today ? L.today : L.date(w.date)}</span>
        <button onClick={() => setDay(day + 1)} disabled={day >= today} aria-label={L.next}><Icon name="arrow" size={18} /></button>
      </header>
      <p className="lx-wod-word">
        <strong>{w.en}</strong>
        <button onClick={() => speak(w.en)} aria-label={L.say(w.en)}><Icon name="speaker" size={22} /></button>
      </p>
      <p><span className="lx-ipa">/{w.ipa}/</span> <span lang={ru ? 'ru' : 'uz'}>{ru ? w.ru : w.uz}</span></p>
      <button className="lx-wod-ex" onClick={() => speak(w.ex)}>{w.ex}<small lang={ru ? 'ru' : 'uz'}>{ru ? w.exRu : w.exUz}</small></button>
    </article>
  )
}
