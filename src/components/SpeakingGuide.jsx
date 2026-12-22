import { useEffect, useState } from 'react'
import { Icon, speak, tone, tint } from './ui.jsx'
import { splitBlanks } from '../data/speakingGuides.js'

// Speaking qo'llanmasi: bo'limlar ochiladi-yopiladi, iboralar bosilsa o'qiladi, qoliplarda [bo'sh joy] ajratib ko'rsatiladi.
export default function SpeakingGuide({ guide, color, soft }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="flex flex-col gap-3 max-w-3xl">
      <p className="text-ink/80 leading-relaxed">{guide.lead}</p>
      {guide.sections.map((s, i) => (
        <section key={s.title} className="card overflow-hidden">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full p-5 flex items-center gap-4 text-left">
            <span className="w-10 h-10 rounded-xl grid place-items-center font-bold shrink-0" style={{ background: tint(soft), color: tone(color) }}>{i + 1}</span>
            <span className="flex-1 font-bold text-lg">{s.title}</span>
            <Icon name="arrow" className={`transition shrink-0 ${open === i ? 'rotate-90' : ''}`} />
          </button>
          {open === i && (
            <div className="px-5 pb-6 flex flex-col gap-4">
              {s.intro && <p className="text-ink/75">{s.intro}</p>}
              {s.blocks.map((b, j) => <Block key={j} b={b} color={color} soft={soft} />)}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

function Block({ b, color, soft }) {
  if (b.type === 'steps') return (
    <ol className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
      {b.items.map(([t, d], k) => (
        <li key={t} className="rounded-2xl p-4 border border-line bg-paper">
          <span className="block font-bold" style={{ color: tone(color) }}>{k + 1}. {t}</span>
          <span className="block text-[15px] text-ink/80 mt-1">{d}</span>
        </li>
      ))}
    </ol>
  )
  if (b.type === 'phrases') return (
    <div className="flex flex-col divide-y divide-line border border-line rounded-2xl">
      {b.items.map(([label, list]) => (
        <div key={label} className="p-4 grid gap-2 sm:grid-cols-[180px_1fr]">
          <span className="font-semibold">{label}</span>
          <span className="flex flex-wrap gap-2">
            {list.map((p) => <button key={p} onClick={() => speak(p.replace(/…/g, ''))} className="chip bg-paper hover:border-ink text-left min-h-[36px]"><Icon name="speaker" size={14} className="shrink-0" />{p}</button>)}
          </span>
        </div>
      ))}
    </div>
  )
  if (b.type === 'template') return (
    <div className="rounded-2xl border border-line p-4 flex flex-col gap-3">
      <h3 className="font-bold">{b.title}</h3>
      {b.text && (
        <p className="leading-loose text-[16px]">
          {splitBlanks(b.text).map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <mark key={k} className="rounded-md px-1.5 py-0.5 font-semibold" style={{ background: tint(soft), color: tone(color) }}>{p.blank}</mark>))}
        </p>
      )}
      {b.example && (
        <div className="rounded-xl bg-paper p-3 flex gap-3 items-start">
          <button onClick={() => speak(b.example)} aria-label="Misolni tinglash" className="shrink-0 p-2 -m-1 rounded-lg hover:bg-white"><Icon name="speaker" size={18} /></button>
          <p className="text-[15px] text-ink/85 leading-relaxed"><b>Misol: </b>{b.example}</p>
        </div>
      )}
    </div>
  )
  if (b.type === 'tip') return <p className="text-[15px] rounded-xl p-3 border-l-4" style={{ borderColor: tone(color), background: tint(soft) }}>💡 {b.text}</p>
  if (b.type === 'practice') return <Practice items={b.items} seconds={b.seconds} color={color} soft={soft} />
  return null
}

// Savolni tanlang → eshiting → taymer bilan gapiring
function Practice({ items, seconds, color, soft }) {
  const [q, setQ] = useState(0)
  const [left, setLeft] = useState(null)
  useEffect(() => {
    if (!left) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  const pick = (k) => { setQ(k); setLeft(null) }
  const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  return (
    <div className="rounded-2xl p-4 flex flex-col gap-3" style={{ background: tint(soft) }}>
      <h3 className="font-bold">Endi o‘zingiz gapiring</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((it, k) => <button key={it} onClick={() => pick(k)} aria-pressed={q === k} aria-label={`${k + 1}-savol`} className={`chip min-h-[40px] min-w-[40px] justify-center ${q === k ? 'bg-ink text-white border-ink' : 'bg-white'}`}>{k + 1}</button>)}
      </div>
      <p className="text-lg font-semibold">{items[q]}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => speak(items[q])} className="h-11 px-4 rounded-xl border border-line bg-white font-semibold inline-flex items-center gap-2"><Icon name="speaker" size={16} />Tinglash</button>
        <button onClick={() => setLeft(left ? null : seconds)} className="h-11 px-4 rounded-xl font-semibold text-white" style={{ background: color }}>{left ? 'To‘xtatish' : `Gapirish · ${mm(seconds)}`}</button>
        {left !== null && <span aria-live="polite" className="font-display text-2xl font-bold tabular-nums">{left ? mm(left) : 'Vaqt tugadi!'}</span>}
      </div>
    </div>
  )
}
