import { useEffect, useRef } from 'react'
import { reducedMotion } from './Celebrate.jsx'
import { TAU, slices, indexAt, randomUnit, spinPos } from '../lib/wheel.js'

const BULBS = 28
const INK = '#0B1020', LIME = '#D4FF3A'

function textOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? INK : '#fff'
}
// Yonma-yon bo'laklar bir xil rangda bo'lmasin (oxirgisi birinchisiga tegib turadi)
export const colorAt = (colors, i, n) => colors[i === n - 1 && n > 1 && n % colors.length === 1 ? 1 : i % colors.length]

// G'ildirak yuzi bir marta chiziladi, keyin faqat aylantiriladi — ro'yxat uzun bo'lsa ham silliq
function paintFace(entries, sl, colors, R, dpr) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = Math.ceil(R * 2 * dpr)
  const c = cv.getContext('2d')
  c.scale(dpr, dpr); c.translate(R, R)
  sl.forEach((s, i) => {
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, s.from, s.to); c.closePath()
    c.fillStyle = colorAt(colors, i, sl.length); c.fill()
    if (sl.length > 1 && sl.length < 150) { c.strokeStyle = 'rgba(11,16,32,.35)'; c.lineWidth = 1.5; c.stroke() }
  })
  const shade = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R)
  shade.addColorStop(0, 'rgba(255,255,255,.16)'); shade.addColorStop(0.6, 'rgba(255,255,255,0)'); shade.addColorStop(1, 'rgba(11,16,32,.28)')
  c.fillStyle = shade; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill()
  c.textAlign = 'right'; c.textBaseline = 'middle'
  sl.forEach((s, i) => {
    const angle = Math.min(s.to - s.from, Math.PI / 2)
    const font = (p) => `700 ${p}px "Bricolage Grotesque", Inter, sans-serif`
    c.font = font(100)
    const width = (t) => c.measureText(t).width / 100
    // Harflar bo'lakning ichki (tor) uchiga ham sig'adigan o'lcham; `rows` — qatorlar soni
    const fit = (k, rows) => Math.min(R * 0.125, (R * 0.9) / (k + (rows - 0.15) / angle), (R * 0.64) / k)
    const name = entries[i].name
    let lines = [name], px = fit(width(name), 1)
    // Uzun ism-familiya ikki qatorda yirikroq chiqsa — bo'linadi
    const words = name.split(/\s+/)
    for (let w = 1; w < Math.min(words.length, 8); w++) {
      const two = [words.slice(0, w).join(' '), words.slice(w).join(' ')]
      const p = fit(Math.max(...two.map(width)), 2)
      if (p > px * 1.15) { lines = two; px = p }
    }
    px = Math.max(px, Math.min(R * 0.048, (angle * R * 0.6) / lines.length))
    if (px < 5) return
    c.font = font(px)
    const room = R * 0.9 - Math.max(R * 0.25, (px * (lines.length - 0.15)) / angle)
    lines = lines.map((t) => {
      if (c.measureText(t).width <= room + 1) return t
      const ch = [...t]; while (ch.length > 1 && c.measureText(ch.join('') + '…').width > room) ch.pop()
      return ch.join('') + '…'
    })
    c.save(); c.rotate((s.from + s.to) / 2); c.fillStyle = textOn(colorAt(colors, i, sl.length))
    lines.forEach((t, l) => c.fillText(t, R * 0.9, (l - (lines.length - 1) / 2) * px * 1.02)); c.restore()
  })
  return cv
}

function tone(ctx, hz, at, sec, vol, type = 'triangle') {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.value = hz; o.connect(g).connect(ctx.destination)
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + sec)
  o.start(at); o.stop(at + sec)
}

// `control.current.spin()` — aylantirish; tugagach onDone(entry, rang)
export default function WheelCanvas({ L, entries, colors, seconds, sound, control, onStart, onDone }) {
  const ref = useRef(null)
  const P = useRef(null); P.current = { label: L.spin, entries, seconds, sound, colors, onStart, onDone }
  const S = useRef({ rot: 0, sl: [], face: null, R: 0, size: 0, dpr: 1, spin: null, idle: true, win: -1, winT: 0, flick: 0, seg: -1, tickT: 0, raf: 0, last: 0 })
  const audio = useRef(null); const done = useRef(null)

  function draw(t) {
    const s = S.current, c = ref.current?.getContext('2d')
    if (!c || !s.size) return
    const { size, R, dpr } = s, m = size / 2
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, size, size); c.translate(m, m)
    // Gardish va chiroqlar
    const rim = R + m * 0.055
    c.beginPath(); c.arc(0, 0, rim + m * 0.035, 0, TAU); c.fillStyle = '#2A3358'; c.fill()
    c.beginPath(); c.arc(0, 0, rim + m * 0.018, 0, TAU); c.fillStyle = '#161C30'; c.fill()
    const won = s.win >= 0 && t - s.winT < 2600
    for (let i = 0; i < BULBS; i++) {
      const on = won ? Math.floor((t - s.winT) / 160) % 2 === 0 : s.spin ? (i + Math.floor(t / 70)) % 4 === 0 : i % 2 === 0
      const a = (i + 0.5) / BULBS * TAU
      const x = Math.cos(a) * (rim - m * 0.009), y = Math.sin(a) * (rim - m * 0.009)
      // Nur shadowBlur bilan emas, shaffof doira bilan: kuchsiz doska va telefonlarda ham silliq aylanadi
      if (on) { c.beginPath(); c.arc(x, y, m * 0.027, 0, TAU); c.fillStyle = 'rgba(212,255,58,.25)'; c.fill() }
      c.beginPath(); c.arc(x, y, m * 0.014, 0, TAU); c.fillStyle = on ? LIME : '#56608C'; c.fill()
    }
    // Yuz
    c.save(); c.rotate(s.rot)
    if (s.face) c.drawImage(s.face, -R, -R, R * 2, R * 2)
    else { c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = '#232A45'; c.fill() }
    if (s.win >= 0 && s.sl.length > 1 && s.sl[s.win]) {
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, s.sl[s.win].to, s.sl[s.win].from + TAU); c.closePath(); c.fillStyle = 'rgba(11,16,32,.62)'; c.fill()
    }
    c.restore()
    // Markaz
    const h = R * 0.2
    c.beginPath(); c.arc(0, 0, h * 1.14, 0, TAU); c.fillStyle = INK; c.fill()
    c.beginPath(); c.arc(0, 0, h, 0, TAU); c.fillStyle = LIME; c.fill()
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'
    const label = s.spin ? '…' : P.current.label
    const font = (px) => `700 ${px}px "Bricolage Grotesque", Inter, sans-serif`
    c.font = font(100); c.font = font(Math.min(h * 0.6, (h * 165) / c.measureText(label).width))
    c.fillText(label, 0, 0)
    // Ko'rsatkich: har bo'lak chegarasida silkinadi
    c.save(); c.translate(rim + m * 0.03, 0); c.rotate(-s.flick * 0.45)
    c.beginPath(); c.moveTo(-m * 0.15, 0); c.lineTo(m * 0.012, -m * 0.05); c.lineTo(m * 0.012, m * 0.05); c.closePath()
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = m * 0.012; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = m * 0.03; c.stroke(); c.fill(); c.restore()
  }

  function loop(t) {
    const s = S.current, dt = Math.min(64, t - (s.last || t)); s.last = t
    if (s.spin) {
      const k = (t - s.spin.t0) / s.spin.ms
      s.rot = s.spin.from + s.spin.by * spinPos(k)
      const seg = indexAt(s.sl, s.rot)
      if (seg !== s.seg && s.sl.length > 1) {
        s.seg = seg; s.flick = 1
        if (P.current.sound && audio.current && t - s.tickT > 38) { s.tickT = t; tone(audio.current, 900 + (seg % 3) * 90, audio.current.currentTime, 0.04, 0.12) }
      }
      if (k >= 1) finish(t)
    } else if (s.idle) s.rot += dt * 0.00012
    s.flick *= Math.exp(-dt / 70)
    draw(t)
    s.raf = s.spin || s.idle || s.flick > 0.01 || (s.win >= 0 && t - s.winT < 2700) ? requestAnimationFrame(loop) : 0
  }
  function kick() { const s = S.current; if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(loop) } }

  function finish(t) {
    const s = S.current, { entries: es, colors: cs, sound: snd } = P.current
    s.rot %= TAU; s.spin = null; s.win = indexAt(s.sl, s.rot); s.winT = t
    const ctx = audio.current
    if (snd && ctx) [523, 659, 784, 1047].forEach((hz, i) => tone(ctx, hz, ctx.currentTime + i * 0.11, i === 3 ? 0.7 : 0.25, 0.2))
    const i = s.win
    done.current = setTimeout(() => P.current.onDone(es[i], colorAt(cs, i, es.length)), 500)
  }
  function spin() {
    const s = S.current, { entries: es, seconds: sec } = P.current
    if (s.spin || !es.length) return
    clearTimeout(done.current)
    try { audio.current ||= new AudioContext(); audio.current.resume() } catch (e) {}
    s.idle = false; s.win = -1; s.seg = indexAt(s.sl, s.rot)
    s.spin = { t0: performance.now(), from: s.rot, by: TAU * (Math.max(3, Math.round(sec)) + randomUnit()), ms: reducedMotion() ? 300 : sec * 1000 }
    P.current.onStart(); kick()
  }
  control.current = { spin }

  function paint() {
    const s = S.current
    s.sl = slices(P.current.entries)
    s.face = s.size && s.sl.length ? paintFace(P.current.entries, s.sl, P.current.colors, s.R, s.dpr) : null
    kick()
  }
  useEffect(() => { S.current.win = -1; paint() }, [entries, colors])
  useEffect(kick, [L])
  useEffect(() => {
    const cv = ref.current, s = S.current
    if (reducedMotion()) s.idle = false
    const ro = new ResizeObserver(() => {
      const size = cv.clientWidth
      if (!size || size === s.size) return
      s.size = size; s.dpr = Math.min(2, (window.devicePixelRatio || 1) * cv.getBoundingClientRect().width / size); /* CSS zoom (4K doska) ham hisobda */ s.R = (size / 2) * 0.9
      cv.width = cv.height = Math.round(size * s.dpr)
      paint()
    })
    ro.observe(cv)
    let alive = true
    document.fonts?.ready.then(() => alive && paint())
    return () => { alive = false; ro.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; clearTimeout(done.current); audio.current?.close(); audio.current = null }
  }, [])

  return (
    <button className="wheel-btn" onClick={spin} disabled={!entries.length} aria-label={L.spinLabel}>
      <canvas ref={ref} aria-hidden="true" />
    </button>
  )
}
