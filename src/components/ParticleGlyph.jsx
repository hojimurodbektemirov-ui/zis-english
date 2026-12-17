import { useEffect, useRef } from 'react'

// Zarralardan yig'ilgan 3D shakl: ZIS belgisi yoki matn (sinf raqami). Shakl almashsa, zarralar yangisiga uchib o'tadi.
const S = 220
const BUBBLE = 'M14 2h36a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H24l-12 8v-8.6A12 12 0 0 1 2 44V14A12 12 0 0 1 14 2z'

// Shakl ichidan tasodifiy nuqtalar [-1..1]. Yarmi chetidan olinadi: kontur aniq ko'rinadi.
function sample(glyph, n) {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d', { willReadFrequently: true })
  if (glyph === 'zis') {
    g.scale(S / 64, S / 64)
    g.fill(new Path2D(BUBBLE))
    g.globalCompositeOperation = 'destination-out'
    g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'
    g.stroke(new Path2D('M20 18h24L20 40h24'))
  } else {
    g.font = '800 200px "Bricolage Grotesque", Inter, sans-serif'
    const m = g.measureText(glyph)
    const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    const k = Math.min((S - 8) / w, (S - 8) / h)
    g.translate(S / 2, S / 2); g.scale(k, k)
    g.fillText(glyph, m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2)
  }
  const a = g.getImageData(0, 0, S, S).data
  const on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && a[(y * S + x) * 4 + 3] > 120
  const all = [], edge = []
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (!on(x, y)) continue
    all.push(x, y)
    if (!on(x - 2, y) || !on(x + 2, y) || !on(x, y - 2) || !on(x, y + 2)) edge.push(x, y)
  }
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const from = i % 2 ? edge : all
    const k = Math.floor(Math.random() * (from.length / 2)) * 2
    out[i * 3] = ((from[k] + Math.random()) / S - 0.5) * 2
    out[i * 3 + 1] = ((from[k + 1] + Math.random()) / S - 0.5) * 2
    out[i * 3 + 2] = i % 2 ? (Math.random() - 0.5) * 0.44 : (Math.random() < 0.5 ? -0.22 : 0.22)
  }
  return out
}

export default function ParticleGlyph({ glyph, className = '' }) {
  const ref = useRef(null)
  const morph = useRef(null)

  useEffect(() => {
    const cv = ref.current, cx = cv.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const n = innerWidth < 700 ? 3600 : 9000
    const dust = Math.round(n * 0.06) // shakl atrofida aylanib yuradigan zarralar
    const pos = new Float32Array(n * 3), to = new Float32Array(n * 3), sp = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, f = Math.random() * 6.283, r = 1.25 + Math.random() * 0.7, q = Math.sqrt(1 - u * u)
      pos[i * 3] = r * q * Math.cos(f); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * q * Math.sin(f)
      sp[i] = 2.2 + Math.random() * 3.6
    }
    to.set(pos)

    let W = 0, H = 0, D = 1, raf = 0, last = 0, t = 0, mx = 0, my = 0, rx = 0, ry = 0, seen = true
    const size = () => {
      const b = cv.getBoundingClientRect()
      D = Math.min(2, devicePixelRatio || 1)
      W = cv.width = Math.max(1, Math.round(b.width * D)); H = cv.height = Math.max(1, Math.round(b.height * D))
      if (still) draw(0)
    }
    function draw(dt) {
      t += dt
      const spread = still ? 0 : Math.min(1, Math.max(0, scrollY / innerHeight)) // pastga surilganda shakl tarqaladi
      rx += (my * 0.28 - rx) * Math.min(1, dt * 4); ry += (mx * 0.55 + Math.sin(t * 0.55) * 0.42 - ry) * Math.min(1, dt * 4)
      const sy = Math.sin(ry), cy = Math.cos(ry), sx = Math.sin(rx), cX = Math.cos(rx)
      const k = Math.min(W, H) * 0.4, px = Math.max(1, Math.min(W, H) / 430)
      cx.clearRect(0, 0, W, H)
      // Uzoqdagi zarralar to'q, yaqindagisi oq: chuqurlik shundan seziladi
      const far = [], mid = [], near = []
      for (let i = 0; i < n; i++) {
        const j = i * 3, e = still ? 1 : 1 - Math.exp(-sp[i] * dt)
        for (let q = 0; q < 3; q++) pos[j + q] += (to[j + q] - pos[j + q]) * e
        let x = pos[j], y = pos[j + 1], z = pos[j + 2]
        if (i < dust) { const c = Math.cos(t * 0.12), s = Math.sin(t * 0.12); const o = x * c - z * s; z = x * s + z * c; x = o }
        if (spread) { const b = 1 + spread * (0.6 + (i % 17) * 0.16); x *= b; y *= b; z *= b }
        const x1 = x * cy + z * sy, z1 = z * cy - x * sy
        const y1 = y * cX - z1 * sx, z2 = z1 * cX + y * sx
        const p = 3.4 / (3.4 - z2)
        ;(i < dust || z2 < -0.08 ? far : z2 < 0.12 ? mid : near).push(W / 2 + x1 * k * p, H / 2 + y1 * k * p, p)
      }
      for (const [list, color, r] of [[far, '#7F78FF', 1.1], [mid, '#BDB8FF', 1.35], [near, '#FFFFFF', 1.6]]) {
        cx.fillStyle = color; cx.globalAlpha = (list === far ? 0.6 : 0.92) * (1 - spread * 0.7)
        for (let i = 0; i < list.length; i += 3) { const s = r * px * list[i + 2]; cx.fillRect(list[i], list[i + 1], s, s) }
      }
    }
    const loop = (now) => {
      raf = 0
      if (!seen) return
      draw(Math.min(0.1, (now - last) / 1000)); last = now
      raf = requestAnimationFrame(loop)
    }
    const run = () => { if (!still && seen && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }

    morph.current = (gl) => {
      const s = sample(gl, n)
      to.set(s.subarray(dust * 3), dust * 3)
      if (still) draw(0)
    }
    const move = (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1 }
    const ro = new ResizeObserver(size); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }); io.observe(cv)
    if (!still) addEventListener('pointermove', move, { passive: true })
    size(); run()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); morph.current = null }
  }, [])

  // Shrift kelguncha kutiladi, aks holda raqam zaxira shriftda yig'iladi
  useEffect(() => {
    let on = true
    const go = () => on && morph.current?.(glyph)
    if (glyph === 'zis' || !document.fonts) go()
    else document.fonts.load('800 200px "Bricolage Grotesque"').then(go, go)
    return () => { on = false }
  }, [glyph])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
