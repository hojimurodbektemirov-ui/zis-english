import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Harakatni kamaytirish sozlamasi yoqilgan bo'lsa — konfetti va sanash animatsiyasi o'chadi
export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const PALETTE = ['#D4FF3A', '#4338CA', '#FFC93C', '#F25C54', '#2F7BF6', '#18794E', '#ffffff']

// Konfetti: ekran ustida qisqa (≈2.4 s) portlash. `burst` o'zgarganda qayta otiladi.
export function Confetti({ burst, origin = { x: 0.5, y: 0.35 }, count = 150, root }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!burst || reducedMotion()) return
    const cv = ref.current; if (!cv) return
    const ctx = cv.getContext('2d'); if (!ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = window.innerWidth, H = window.innerHeight
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr)
    const ox = origin.x * W, oy = origin.y * H
    const parts = Array.from({ length: count }, (_, i) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.35
      const v = 7 + Math.random() * 11
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, c: PALETTE[i % PALETTE.length], shape: i % 4 }
    })
    let raf, t0 = performance.now()
    const tick = (t) => {
      const age = (t - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      for (const p of parts) {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.32; p.x += p.vx; p.y += p.vy; p.r += p.vr
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 1.6) / 0.8)
        ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c
        if (p.shape === 0) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill() }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 2)
        ctx.restore()
      }
      if (age < 2.4) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [burst])
  if (!burst || typeof document === 'undefined') return null
  // Portal: ota elementdagi transform/backdrop-filter `fixed` joylashuvni buzmasin
  return createPortal(<canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-screen h-screen pointer-events-none z-[60]" />, root || document.body)
}

// Raqamni 0 dan qiymatgacha silliq sanab chiqadi
export function useCountUp(value, ms = 900) {
  const [v, setV] = useState(() => (reducedMotion() ? value : 0))
  useEffect(() => {
    if (reducedMotion()) { setV(value); return }
    let raf; const t0 = performance.now(); const from = 0
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - k, 3); setV(Math.round(from + (value - from) * e)); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return v
}
export function CountUp({ value, ms }) { return <>{useCountUp(value, ms)}</> }

// Yangi daraja: ekran markazida nishon va nur halqasi
export function LevelUpModal({ level, coins, onClose }) {
  const btn = useRef(null)
  useEffect(() => {
    btn.current?.focus()
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="lvl-h" className="fixed inset-0 z-[55] grid place-items-center p-4 bg-[#05081a]/70 backdrop-blur-sm lvl-fade" onClick={onClose}>
      <div className="relative w-[min(380px,100%)] rounded-[32px] bg-ink text-white p-8 pt-10 text-center flex flex-col items-center gap-3 lvl-card" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-40 h-40 grid place-items-center">
          <span className="absolute inset-0 rounded-full lvl-rays" aria-hidden="true" />
          <svg viewBox="0 0 120 120" className="relative w-32 h-32 lvl-badge" aria-hidden="true">
            <defs><linearGradient id="lvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8FF8A" /><stop offset="1" stopColor="#A6D80F" /></linearGradient></defs>
            <path d="M60 6 106 32v56L60 114 14 88V32z" fill="url(#lvg)" />
            <path d="M60 16 97 37v46L60 104 23 83V37z" fill="none" stroke="#0B1020" strokeOpacity=".18" strokeWidth="3" />
            <text x="60" y="74" textAnchor="middle" fontFamily="Bricolage Grotesque, Inter, sans-serif" fontWeight="700" fontSize="42" fill="#0B1020">{level}</text>
          </svg>
        </div>
        <p className="eyebrow !text-lime">Yangi daraja</p>
        <h2 id="lvl-h" className="text-3xl font-bold">Daraja {level} ochildi!</h2>
        <p className="text-white/70">Har kuni ozgina — mana natijasi. {coins ? <>Sovg‘a: <b className="text-sun">+{coins} tanga</b>.</> : null}</p>
        <button ref={btn} onClick={onClose} className="btn-lime w-full mt-2">Davom etish</button>
      </div>
    </div>
  )
}
