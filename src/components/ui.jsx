import { useEffect, useState } from 'react'
import { speak as voiceSpeak } from '../lib/voice.js'
import { avatarOf } from '../lib/engine.js'
import { Confetti, CountUp, LevelUpModal } from './Celebrate.jsx'

const P = {
  flame: 'M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.5-2.5 1.8-2.5.8-2.5 1.9 1 1.8 2.5 1.8 2.5-.8 2.5-1.8',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  home: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M3 5h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v14h-7a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3z',
  cards: 'M3 7h13v13H3zM8 3h13v13',
  swords: 'M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 14 2h3v3l-4.5 4.5M5 14l-2 2 2 2 2-2',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  mic: 'M9 3h6v11H9zM5 11a7 7 0 0 0 14 0M12 18v3',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 11a2.5 2.5 0 1 0 0-5M17 14a4 4 0 0 1 4 6',
  chart: 'M4 20h16M7 16V9M12 16V5M17 16v-4',
  check: 'M5 12l5 5L20 7',
  checks: 'M2 12.5l4.5 4.5L16 7.5M12 16l1 1L22.5 7.5',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2.2 2.2 0 0 0 4 0',
  x: 'M6 6l12 12M18 6 6 18',
  speaker: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  star: 'M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z',
  snow: 'M12 2v20M4 6l16 12M20 6 4 18',
  shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
  logout: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10 3 8 4s0 3 4 3c4 0 6-2 4-3s-4 3-4 3',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  plus: 'M12 5v14M5 12h14',
  pulse: 'M3 12h4l3-8 4 16 3-8h4',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  device: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  door: 'M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M15 12h.01',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
}
export function Icon({ name, size = 20, stroke = 2, className = '', fill = 'none' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={P[name]} />
    </svg>
  )
}

// Talaffuz: eng tabiiy native ovoz bilan (src/lib/voice.js — aksent va ovozni foydalanuvchi tanlaydi)
export function speak(text) { voiceSpeak(text) }

// ZIS English belgisi: nutq pufakchasidagi Z (ranglar index.css .zis-mark orqali, dark rejimda almashadi)
export function ZisMark({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={`zis-mark ${className}`} aria-hidden="true">
      <path className="zm-b" d="M14 2h36a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H24l-12 8v-8.6A12 12 0 0 1 2 44V14A12 12 0 0 1 14 2z" />
      <path className="zm-z" d="M20 18h24L20 40h24" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// ZIS IT Department belgisi: maktab ranglarida </> kod belgisi
export function ItMark({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0F4037" />
      <path d="M23 21 12 32l11 11M41 21l11 11-11 11" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 16 28 48" stroke="#2EB540" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ kid = false, compact = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <ZisMark className="w-10 h-10 shrink-0" />
      <span className={`whitespace-nowrap font-bold text-[21px] tracking-tight ${kid ? 'font-kid' : 'font-display'} ${compact ? 'hidden sm:inline' : ''}`}>ZIS English</span>
    </span>
  )
}

export function Bar({ pct, color = '#4338CA', track = '#EEF0F7', h = 10 }) {
  return (
    <div className="rounded-full overflow-hidden" style={{ background: track, height: h }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: Math.max(0, Math.min(100, pct)) + '%', background: color }} />
    </div>
  )
}

// Mukofot oynasi: XP sanab chiqadi, zanjir/kvest/daraja bo'lsa — konfetti, yangi darajada — markaziy oyna
export function RewardToast({ result, onClose }) {
  const [lvl, setLvl] = useState(null)
  useEffect(() => { if (result?.ok && result.levelUp) setLvl(result.level) }, [result])
  useEffect(() => { if (!result) return; const t = setTimeout(onClose, result.levelUp || result.questsDone ? 5200 : 3400); return () => clearTimeout(t) }, [result, onClose])
  const big = result?.ok && (result.levelUp || result.questsDone || result.streakUp)
  return (
    <>
      {big && <Confetti burst={result} origin={{ x: 0.5, y: result.levelUp ? 0.4 : 0.85 }} />}
      {lvl != null && <LevelUpModal level={lvl} coins={10 * lvl} onClose={() => setLvl(null)} />}
      {result && !result.ok && <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pop bg-ink text-white rounded-2xl px-5 py-4 shadow-2xl max-w-[92vw]">{result.reason}</div>}
      {result?.ok && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 toast-in bg-ink text-white rounded-3xl px-6 py-5 shadow-2xl w-[min(420px,92vw)] overflow-hidden">
          <span className="toast-shine" aria-hidden="true" />
          <div className="relative flex items-center gap-5">
            <div className="font-display text-4xl font-bold text-lime tabular-nums">+<CountUp value={result.xp} /> XP</div>
            <div className="flex items-center gap-1.5 text-sun font-bold text-lg coin-spin"><Icon name="coin" />+{result.coins}</div>
            {result.boosted && <span className="chip bg-lime text-ink">2x</span>}
          </div>
          <div className="relative text-[13px] text-white/60 mt-1">aniqlik ×{result.factors?.accuracy?.toFixed(2)} · streak ×{result.factors?.streak?.toFixed(2)} · takror ×{result.factors?.repeat}</div>
          {result.streakUp && <div className="relative mt-2 flex items-center gap-2 text-[15px] font-semibold"><Icon name="flame" className="text-orange-400 flicker" fill="#FDBA74" />Zanjir: {result.streak} kun</div>}
          {result.messages?.map((m) => <div key={m} className="relative mt-1.5 text-[15px] font-semibold text-lime">{m}</div>)}
        </div>
      )}
    </>
  )
}

export function Empty({ title, text, action }) {
  return (
    <div className="card p-10 text-center flex flex-col items-center gap-3">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-muted max-w-md">{text}</p>
      {action}
    </div>
  )
}

export function Stat({ label, value, sub, tone }) {
  return (
    <div className="card p-5 flex flex-col gap-1">
      <span className="text-sm text-muted">{label}</span>
      <span className={`font-display text-3xl font-bold ${tone || ''}`}>{value}</span>
      {sub && <span className="text-[13px] text-muted">{sub}</span>}
    </div>
  )
}

// Ustoz paneli plitkasi: to'yingan rangli fon (c: sun, coral, blue, violet — teacher.css)
export function Tile({ as: Tag = 'div', c, icon, label, value, sub }) {
  return (
    <Tag className={`tp-tile is-${c}`}>
      <Icon name={icon} size={104} />
      <span>{label}</span>
      <strong className={/^\d/.test(value) ? '' : 'is-text'}>{value}</strong>
      {sub && <small>{sub}</small>}
    </Tag>
  )
}

// Ma'lumotdagi qat'iy rang (daraja, bo'lim) — matn (tone) yoki och fon (tint) sifatida rejimga moslashadi; qiymatlar index.css da
export const tone = (c) => `color-mix(in oklab, ${c} var(--tone-k), var(--tone-to))`
export const tint = (c) => `color-mix(in srgb, ${c} var(--tint-k), var(--tint-to))`

export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

// Rejim: oddiy · ko'zni asrash (sepiya, o'qish uchun) · qorong'i. Tanlov brauzerda saqlanadi.
const THEMES = [['light', 'sun', 'Oddiy rejim'], ['sepia', 'eye', 'Ko‘zni asrash rejimi'], ['dark', 'moon', 'Qorong‘i rejim']]
export function getTheme() { try { return localStorage.getItem('zis-theme') || 'light' } catch (e) { return 'light' } }
export function applyTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('zis-theme', t) } catch (e) {} }
export function ThemeToggle() {
  const [t, setT] = useState(getTheme)
  const i = Math.max(0, THEMES.findIndex(([k]) => k === t))
  const next = THEMES[(i + 1) % THEMES.length]
  function cycle() { applyTheme(next[0]); setT(next[0]) }
  return (
    <button onClick={cycle} title={`${THEMES[i][2]} — bosing: ${next[2]}`} aria-label={`${THEMES[i][2]}. ${next[2]}ga o‘tish`} className="w-10 h-10 rounded-xl grid place-items-center text-muted hover:text-ink hover:bg-paper shrink-0">
      <Icon name={THEMES[i][1]} size={20} />
    </button>
  )
}

// Foydalanuvchi avatari: do'kondan olingan ko'rinish (oddiy — rangli ramka, noyob — aylanuvchi nurli ramka)
export function UserAvatar({ u, size = 36, className = '' }) {
  const a = avatarOf(u)
  const name = u?.name || u?.fullName || '?'
  const inner = (
    <span className="w-full h-full rounded-full grid place-items-center font-bold overflow-hidden" style={{ background: a.bg, color: a.fg || '#fff', fontSize: a.emoji ? size * 0.52 : size * 0.38, lineHeight: 1 }}>
      {a.emoji ? <span aria-hidden="true">{a.emoji}</span> : name.slice(0, 2).toUpperCase()}
    </span>
  )
  const label = `${name}: ${a.name} avatar`
  if (a.glow) return (
    <span role="img" aria-label={label} className={`avatar-epic shrink-0 rounded-full p-[3px] inline-block ${className}`} style={{ width: size, height: size, '--glow': `conic-gradient(${a.glow.join(', ')})` }}>{inner}</span>
  )
  return (
    <span role="img" aria-label={label} className={`shrink-0 rounded-full inline-block ${className}`} style={{ width: size, height: size, boxShadow: a.ring ? `0 0 0 2px #fff, 0 0 0 4px ${a.ring}` : undefined }}>{inner}</span>
  )
}
