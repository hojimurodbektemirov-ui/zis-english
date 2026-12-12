import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

// Tungi osmon: shimol yog'dusi (aurora), yulduzlar va o'tkir qorli cho'qqilar.
// Tashqaridan boshqarish: ref.pulse(x) — harf terilganda nur, ref.storm() — xato parolda qizil bo'ron,
// ref.flood() — muvaffaqiyatda osmon yorishadi, ref.reset() — oddiy holat.

const COLORS = {
  green: [70, 255, 170],
  teal: [60, 215, 255],
  violet: [165, 110, 255],
  red: [255, 55, 75],
}

function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Aurora "parda"sining bitta ustuni uchun vertikal gradient: tepasi xira, pastki cheti yorqin
function makeSprite([r, g, b]) {
  const c = document.createElement('canvas')
  c.width = 1
  c.height = 256
  const x = c.getContext('2d')
  const gr = x.createLinearGradient(0, 0, 0, 256)
  gr.addColorStop(0, `rgba(${r},${g},${b},0)`)
  gr.addColorStop(0.55, `rgba(${r},${g},${b},0.18)`)
  gr.addColorStop(0.88, `rgba(${r},${g},${b},0.75)`)
  gr.addColorStop(0.94, `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},0.95)`)
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`)
  x.fillStyle = gr
  x.fillRect(0, 0, 1, 256)
  return c
}

// O'tkir cho'qqili tog' tizmasi: cho'qqi va vodiy nuqtalari, keyin o'rta nuqtani siljitish bilan qirrali chiziq
function ridge(w, base, range, rand, spacing) {
  const keys = []
  let x = -40
  let peak = true
  while (x < w + 80) {
    const y = peak ? base - range * (0.45 + rand() * 0.55) : base - range * (0.05 + rand() * 0.3)
    keys.push({ x, y, peak })
    x += spacing * (0.35 + rand() * 0.45)
    peak = !peak
  }
  let pts = keys.map((k) => [k.x, k.y])
  for (let pass = 0; pass < 4; pass++) {
    const next = []
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i]
      const [x2, y2] = pts[i + 1]
      const len = Math.hypot(x2 - x1, y2 - y1)
      next.push(pts[i], [(x1 + x2) / 2, (y1 + y2) / 2 + (rand() - 0.5) * len * 0.16])
    }
    next.push(pts[pts.length - 1])
    pts = next
  }
  return { pts, keys }
}

function buildMountains(w, h, seed) {
  const rand = rng(seed)
  const layers = [
    { base: 0.66, range: 0.3, body: ['#31477a', '#1d2c52'], snow: 0.4, shade: 0.18, spacing: 0.22 },
    { base: 0.74, range: 0.3, body: ['#1f2f5a', '#121d3b'], snow: 0.55, shade: 0.22, spacing: 0.28 },
    { base: 0.84, range: 0.32, body: ['#121c3a', '#0a1126'], snow: 0.7, shade: 0.26, spacing: 0.34 },
    { base: 0.97, range: 0.3, body: ['#090f22', '#050914'], snow: 0.8, shade: 0.3, spacing: 0.42 },
  ]
  const body = document.createElement('canvas')
  const snow = document.createElement('canvas')
  body.width = snow.width = w
  body.height = snow.height = h
  const bx = body.getContext('2d')
  const sx = snow.getContext('2d')
  const unit = Math.max(w, h * 1.4)

  layers.forEach((L, i) => {
    const base = h * L.base
    const range = h * L.range
    const { pts, keys } = ridge(w, base, range, rand, unit * L.spacing)
    const shape = new Path2D()
    shape.moveTo(-50, h + 10)
    pts.forEach(([x, y]) => shape.lineTo(x, y))
    shape.lineTo(w + 100, h + 10)
    shape.closePath()

    // Tog' tanasi
    const g = bx.createLinearGradient(0, base - range, 0, h)
    g.addColorStop(0, L.body[0])
    g.addColorStop(1, L.body[1])
    bx.fillStyle = g
    bx.fill(shape)

    // Qor chizig'i: faqat baland cho'qqilar oq bo'ladi
    const snowY = base - range * 0.6
    const snowPath = new Path2D()
    snowPath.moveTo(-50, -10)
    for (let x = -50; x <= w + 100; x += 10) snowPath.lineTo(x, snowY + Math.sin(x * 0.05 + i) * 6 + (rand() - 0.5) * 14)
    snowPath.lineTo(w + 100, -10)
    snowPath.closePath()

    const paint = (ctx, color) => {
      ctx.save()
      ctx.clip(shape)
      ctx.fillStyle = color
      ctx.fill(snowPath)
      ctx.restore()
    }
    paint(bx, `rgba(214,228,255,${L.snow})`)
    paint(sx, '#fff')

    // Qirralar: har cho'qqining o'ng yonbag'ri soyada
    bx.save()
    bx.clip(shape)
    bx.fillStyle = `rgba(2,4,14,${L.shade})`
    keys.forEach((k, j) => {
      if (!k.peak || !keys[j + 1]) return
      const v = keys[j + 1]
      bx.beginPath()
      bx.moveTo(k.x, k.y)
      bx.lineTo(v.x, v.y)
      bx.lineTo(v.x + (v.x - k.x) * 0.2, h)
      bx.lineTo(k.x + (v.x - k.x) * 0.15, h)
      bx.closePath()
      bx.fill()
    })
    bx.restore()

    // Qatlamlar orasidagi tuman
    if (i < layers.length - 1) {
      const top = base - range * 0.25, bot = base + h * 0.08
      const m = bx.createLinearGradient(0, top, 0, bot)
      m.addColorStop(0, 'rgba(90,130,200,0)')
      m.addColorStop(0.6, 'rgba(90,130,200,0.2)')
      m.addColorStop(1, 'rgba(90,130,200,0)')
      bx.fillStyle = m
      bx.fillRect(0, top, w, bot - top)
    }
  })
  return { body, snow }
}

const AuroraSky = forwardRef(function AuroraSky({ className = '' }, ref) {
  const canvasRef = useRef(null)
  const st = useRef({ energy: 0, storm: 0, stormTarget: 0, flood: 0, floodTarget: 0, pulses: [], bolts: [], flash: 0 })
  const api = useRef({ draw: () => {}, reduced: false })

  useImperativeHandle(ref, () => ({
    pulse(x) {
      const s = st.current
      s.energy = Math.min(1.6, s.energy + 0.35)
      if (!api.current.reduced) s.pulses.push({ x: x ?? 0.5 + (Math.random() - 0.5) * 0.3, t0: performance.now(), hue: Math.random() })
      if (s.pulses.length > 14) s.pulses.shift()
    },
    storm() {
      const s = st.current
      s.stormTarget = 1
      s.floodTarget = 0
      s.stormUntil = performance.now() + 1800
      s.nextBolt = performance.now()
      if (api.current.reduced) { s.storm = 1; api.current.draw(performance.now()) }
    },
    flood() {
      const s = st.current
      s.stormTarget = 0
      s.storm = 0
      s.floodTarget = 1
      if (api.current.reduced) { s.flood = 1; api.current.draw(performance.now()) }
    },
    reset() {
      const s = st.current
      s.stormTarget = 0
      s.floodTarget = 0
      if (api.current.reduced) { s.storm = s.flood = 0; api.current.draw(performance.now()) }
    },
  }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    api.current.reduced = mq.matches
    const sprites = Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, makeSprite(c)]))
    const tint = document.createElement('canvas')
    const tx = tint.getContext('2d')
    let W = 0, H = 0, dpr = 1, mountains = null, stars = []
    const seed = 20261210

    function resize() {
      if (!canvas.clientWidth || !canvas.clientHeight) return // sahifadan olinayotganda o'lcham 0 bo'ladi — ridge() cheksiz aylanib qolardi
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      tint.width = canvas.width
      tint.height = canvas.height
      mountains = buildMountains(canvas.width, canvas.height, seed)
      const r = rng(seed + 7)
      const n = Math.round((W * H) / 2600)
      stars = Array.from({ length: n }, () => ({ x: r() * W, y: r() * H * 0.7, s: r() * 1.3 + 0.2, p: r() * 6.28, f: 0.6 + r() * 2 }))
      if (api.current.reduced) draw(performance.now())
    }

    const bands = [
      { c: 'green', y: 0.16, amp: 0.07, f: 0.0042, sp: 0.18, len: 0.36, a: 0.85, ph: 0 },
      { c: 'teal', y: 0.06, amp: 0.05, f: 0.0031, sp: -0.12, len: 0.3, a: 0.55, ph: 2.1 },
      { c: 'violet', y: 0.01, amp: 0.06, f: 0.0055, sp: 0.1, len: 0.26, a: 0.4, ph: 4.2 },
    ]

    let last = performance.now()
    function draw(now) {
      if (!mountains) return
      const s = st.current
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const reduced = api.current.reduced
      const t = reduced ? 12 : now / 1000

      // Holatlar silliq o'zgaradi
      if (s.stormUntil && now > s.stormUntil) { s.stormTarget = 0; s.stormUntil = 0 }
      s.storm += (s.stormTarget - s.storm) * Math.min(1, dt * (s.stormTarget ? 9 : 1.6))
      s.flood += (s.floodTarget - s.flood) * Math.min(1, dt * 2.2)
      s.energy *= Math.pow(0.25, dt)
      s.flash *= Math.pow(0.002, dt)
      const storm = s.storm, flood = s.flood
      const energy = 1 + s.energy + flood * 0.9

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      // Osmon
      const sky = ctx.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#02040d')
      sky.addColorStop(0.45, storm > 0.05 ? mix('#0a1430', '#2a0610', storm) : '#0a1430')
      sky.addColorStop(0.8, mix('#12305a', '#164a52', flood))
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, H)

      // Yulduzlar
      ctx.fillStyle = '#fff'
      for (const p of stars) {
        ctx.globalAlpha = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.f + p.p))) * (1 - flood * 0.6)
        ctx.fillRect(p.x, p.y, p.s, p.s)
      }

      // Aurora pardalari
      ctx.globalCompositeOperation = 'lighter'
      const step = W > 1200 ? 4 : 3
      const speed = 1 + storm * 2.5
      for (const b of bands) {
        const len = H * b.len * (1 + flood * 0.9)
        const baseY = H * (b.y + storm * 0.03)
        const amp = H * b.amp * (1 + storm * 0.8)
        for (let x = -step; x < W + step; x += step) {
          const yy = baseY + Math.sin(x * b.f + t * b.sp * speed + b.ph) * amp + Math.sin(x * b.f * 2.7 - t * b.sp * 1.9 * speed) * amp * 0.35
          let k = 0.5 + 0.5 * Math.sin(x * 0.011 + t * 0.7 * speed + b.ph)
          k = 0.15 + 0.85 * k * k * (0.7 + 0.3 * Math.sin(x * 0.07 + t * 3))
          const a = Math.min(1, b.a * k * energy * 0.55)
          const l = len * (0.65 + 0.35 * k)
          if (storm < 0.98) {
            ctx.globalAlpha = a * (1 - storm)
            ctx.drawImage(sprites[b.c], x, yy, step + 1, l)
          }
          if (storm > 0.02) {
            ctx.globalAlpha = Math.min(1, a * storm * 1.3)
            ctx.drawImage(sprites.red, x, yy, step + 1, l * (1 + 0.25 * Math.sin(x * 0.2 + t * 20)))
          }
        }
      }

      // Harf terilganda osmonga ko'tariladigan nur
      s.pulses = s.pulses.filter((p) => now - p.t0 < 1100)
      for (const p of s.pulses) {
        const k = (now - p.t0) / 1100
        const x = p.x * W
        const top = H * (0.75 - k * 0.75)
        const hgt = H * 0.28
        const g = ctx.createLinearGradient(0, top, 0, top + hgt)
        const c = storm > 0.5 ? COLORS.red : p.hue < 0.5 ? COLORS.green : COLORS.teal
        g.addColorStop(0, `rgba(${c},0)`)
        g.addColorStop(0.2, `rgba(${c},${0.55 * (1 - k)})`)
        g.addColorStop(1, `rgba(${c},0)`)
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(x - 2, top, 4, hgt)
        const halo = ctx.createRadialGradient(x, top + hgt * 0.25, 0, x, top + hgt * 0.25, 70)
        halo.addColorStop(0, `rgba(${c},${0.35 * (1 - k)})`)
        halo.addColorStop(1, `rgba(${c},0)`)
        ctx.fillStyle = halo
        ctx.fillRect(x - 70, top + hgt * 0.25 - 70, 140, 140)
      }

      // Muvaffaqiyat: butun osmon yorishadi
      if (flood > 0.01) {
        const g = ctx.createLinearGradient(0, 0, 0, H * 0.85)
        g.addColorStop(0, `rgba(60,255,180,${0.05 * flood})`)
        g.addColorStop(0.5, `rgba(60,220,255,${0.3 * flood})`)
        g.addColorStop(1, `rgba(150,120,255,${0.1 * flood})`)
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      }

      // Xato: qizil chaqmoqlar
      if (!reduced && s.stormTarget && now >= (s.nextBolt || 0)) {
        s.bolts.push(bolt(W, H))
        s.flash = 1
        s.nextBolt = now + 260 + Math.random() * 420
      }
      s.bolts = s.bolts.filter((b) => now - b.t0 < 220)
      if (s.flash > 0.01) {
        ctx.globalAlpha = 0.16 * s.flash
        ctx.fillStyle = '#ff3b4d'
        ctx.fillRect(0, 0, W, H)
      }
      for (const b of s.bolts) {
        ctx.globalAlpha = 1 - (now - b.t0) / 220
        ctx.strokeStyle = '#ffd6da'
        ctx.lineWidth = 1.6
        ctx.shadowColor = '#ff2840'
        ctx.shadowBlur = 18
        ctx.stroke(b.path)
        ctx.shadowBlur = 0
      }

      // Tog'lar
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(mountains.body, 0, 0)

      // Qorda aurora aksi
      const glow = storm > 0.5 ? COLORS.red : COLORS.teal
      tx.globalCompositeOperation = 'source-over'
      tx.clearRect(0, 0, tint.width, tint.height)
      tx.drawImage(mountains.snow, 0, 0)
      tx.globalCompositeOperation = 'source-in'
      tx.fillStyle = `rgb(${glow})`
      tx.fillRect(0, 0, tint.width, tint.height)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = Math.min(0.6, 0.12 + s.energy * 0.12 + flood * 0.3 + storm * 0.2 + s.flash * 0.2)
      ctx.drawImage(tint, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
    }
    api.current.draw = draw

    let raf = 0
    const loop = (now) => { draw(now); raf = requestAnimationFrame(loop) }
    const start = () => {
      cancelAnimationFrame(raf)
      if (api.current.reduced) draw(performance.now())
      else raf = requestAnimationFrame(loop)
    }
    const onMq = () => { api.current.reduced = mq.matches; start() }

    resize()
    start()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    mq.addEventListener?.('change', onMq)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mq.removeEventListener?.('change', onMq)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={`block w-full h-full ${className}`} />
})

function bolt(W, H) {
  const path = new Path2D()
  let x = W * (0.1 + Math.random() * 0.8)
  let y = 0
  path.moveTo(x, y)
  while (y < H * 0.55) {
    y += 14 + Math.random() * 26
    x += (Math.random() - 0.5) * 46
    path.lineTo(x, y)
    if (Math.random() < 0.12) {
      path.lineTo(x + (Math.random() - 0.5) * 80, y + 30 + Math.random() * 40)
      path.moveTo(x, y)
    }
  }
  return { path, t0: performance.now() }
}

function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const A = p(a), B = p(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, k)))).join(',')})`
}

export default AuroraSky
