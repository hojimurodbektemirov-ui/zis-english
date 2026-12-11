// Statistika uchun yengil grafiklar (kutubxonasiz): ustunli, gorizontal, issiqlik xaritasi, sparkline.
// Ranglar index.css dagi .viz o'zgaruvchilaridan — dark/sepia rejimlarda o'zi almashadi.
import { useRef, useState } from 'react'

const fmt = (v) => new Intl.NumberFormat('ru-RU').format(Math.round(v || 0))
export { fmt }

// Chiroyli shkala: 0, 5, 10 ... (eng yuqori qiymatdan kattaroq yumaloq son)
function niceMax(v) {
  if (v <= 4) return 4
  const p = 10 ** Math.floor(Math.log10(v)); const m = v / p
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p
}

const tipShift = (f) => (f < 0.15 ? 'translate(-14px, calc(-100% - 10px))' : f > 0.85 ? 'translate(calc(-100% + 14px), calc(-100% - 10px))' : undefined)

// Kunlik ustunli grafik. data: [{ key, label, value, tip: [[nom, qiymat], ...] }]
export function ColumnChart({ data, height = 220, unit = '', ariaLabel }) {
  const [hi, setHi] = useState(null)
  const max = niceMax(Math.max(1, ...data.map((d) => d.value)))
  const ticks = [0, max / 2, max]
  const every = Math.ceil(data.length / 7)
  const h = hi != null ? data[hi] : null
  return (
    <div className="viz relative select-none" role="img" aria-label={ariaLabel}>
      <div className="flex gap-2">
        <div className="relative w-9 shrink-0 text-[12px] text-muted tabular-nums" style={{ height }} aria-hidden="true">
          {ticks.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / max) * 100}%` }}>{fmt(t)}</span>)}
        </div>
        <div className="relative flex-1 min-w-0" style={{ height }} onMouseLeave={() => setHi(null)}>
          {ticks.map((t) => <span key={t} aria-hidden="true" className="absolute inset-x-0 border-t" style={{ top: `${100 - (t / max) * 100}%`, borderColor: 'var(--viz-grid)', borderStyle: t ? 'dashed' : 'solid' }} />)}
          <div className="absolute inset-0 flex items-end" style={{ gap: data.length > 45 ? 1 : 2 }}>
            {data.map((d, i) => (
              <button key={d.key} type="button" className="flex-1 h-full flex items-end justify-center focus:outline-none group" onMouseEnter={() => setHi(i)} onFocus={() => setHi(i)} onBlur={() => setHi(null)} aria-label={`${d.label}: ${fmt(d.value)} ${unit}`}>
                <span className={`viz-col viz-rise block w-full max-w-[28px] rounded-t-[4px] ${hi === i ? 'on' : ''} group-focus-visible:ring-2 group-focus-visible:ring-indigo`} style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0, background: 'var(--viz-1)', animationDelay: `${Math.min(i * 12, 300)}ms` }} />
              </button>
            ))}
          </div>
          {h && (
            <div className="viz-tip" style={{ left: `${((hi + 0.5) / data.length) * 100}%`, top: `${100 - (h.value / max) * 100}%`, transform: tipShift((hi + 0.5) / data.length) }}>
              <p className="font-bold mb-0.5">{h.label}</p>
              {(h.tip || [[unit, fmt(h.value)]]).map(([k, v]) => <p key={k} className="flex justify-between gap-4"><span className="opacity-75">{k}</span><span className="font-semibold tabular-nums">{v}</span></p>)}
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-2" aria-hidden="true">
        <span className="w-9 shrink-0" />
        <div className="relative flex-1 min-w-0 h-4 text-[12px] text-muted">
          {data.map((d, i) => ((i % every === 0 && data.length - 1 - i >= every / 2) || i === data.length - 1) && (
            <span key={d.key} className={`absolute top-0 whitespace-nowrap ${i === 0 || i === data.length - 1 || i === Math.floor((data.length - 1) / 2 / every) * every ? '' : 'hidden sm:block'}`} style={{ left: `${((i + 0.5) / data.length) * 100}%`, transform: i === data.length - 1 ? 'translateX(-85%)' : i === 0 ? 'translateX(-15%)' : 'translateX(-50%)' }}>{d.short || d.label}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

// Gorizontal ustunlar. rows: [{ key, label, value, note }]
export function HBars({ rows, empty = 'Hali ma’lumot yo‘q', unit = '' }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.length) return <p className="text-sm text-muted py-6 text-center">{empty}</p>
  return (
    <ul className="viz flex flex-col gap-3">
      {rows.map((r, i) => (
        <li key={r.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="font-semibold truncate">{r.label}</span>
            <span className="tabular-nums whitespace-nowrap"><b>{fmt(r.value)}</b>{unit && <span className="text-muted"> {unit}</span>}{r.note && <span className="text-muted"> · {r.note}</span>}</span>
          </div>
          <span className="block h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--viz-track)' }}>
            <span className="viz-grow block h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: 'var(--viz-1)', animationDelay: `${i * 60}ms` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

// Hafta kuni × soat issiqlik xaritasi. grid[7][24]
export function Heatmap({ grid, rows, unit = 'kirish' }) {
  const [hi, setHi] = useState(null); const box = useRef(null)
  const max = Math.max(1, ...grid.flat())
  const show = (e, d, hr, v) => {
    const r = e.currentTarget.getBoundingClientRect(); const c = box.current.getBoundingClientRect()
    setHi({ d, hr, v, x: r.left - c.left + r.width / 2 + box.current.scrollLeft, y: r.top - c.top })
  }
  const step = (v) => (v <= 0 ? 0 : Math.min(4, 1 + Math.floor((v / max) * 3.999)))
  return (
    <div ref={box} className="viz relative overflow-x-auto pt-1" onMouseLeave={() => setHi(null)}>
      <table className="border-separate table-fixed min-w-[560px] w-full" style={{ borderSpacing: 3 }} aria-label="Hafta kunlari va soatlar bo‘yicha faollik">
        <thead><tr><th className="w-8" />{Array.from({ length: 24 }, (_, hr) => <th key={hr} scope="col" className="text-[11px] font-normal text-muted tabular-nums">{hr % 3 === 0 ? String(hr).padStart(2, '0') : ''}</th>)}</tr></thead>
        <tbody>{grid.map((row, d) => (
          <tr key={d}>
            <th scope="row" className="text-[12px] font-semibold text-muted text-left pr-1">{rows[d]}</th>
            {row.map((v, hr) => (
              <td key={hr} className="p-0">
                <span onMouseEnter={(e) => show(e, d, hr, v)} onFocus={(e) => show(e, d, hr, v)} onBlur={() => setHi(null)}
                  aria-label={`${rows[d]}, ${String(hr).padStart(2, '0')}:00 — ${v} ${unit}`}
                  className={`block h-6 rounded-[5px] outline-none focus-visible:ring-2 focus-visible:ring-indigo ${hi && hi.d === d && hi.hr === hr ? 'ring-2 ring-ink/70' : ''}`}
                  style={{ background: `var(--seq-${step(v)})` }} />
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
      {hi && <div className="viz-tip" style={hi.d < 2 ? { left: hi.x, top: hi.y + 34, transform: 'translate(-50%, 0)' } : { left: hi.x, top: hi.y }}><b>{rows[hi.d]}, {String(hi.hr).padStart(2, '0')}:00–{String(hi.hr + 1).padStart(2, '0')}:00</b><br />{hi.v} {unit}</div>}
      <div className="flex items-center gap-2 justify-end mt-2 text-[12px] text-muted" aria-hidden="true">
        Kam {[0, 1, 2, 3, 4].map((i) => <span key={i} className="w-4 h-4 rounded-[4px]" style={{ background: `var(--seq-${i})` }} />)} Ko‘p
      </div>
    </div>
  )
}

// Kichik chiziqli grafik (jadval ichida)
export function Sparkline({ values, w = 96, h = 28 }) {
  const max = Math.max(1, ...values)
  if (!values.length) return null
  const x = (i) => (values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 4) + 2)
  const y = (v) => h - 3 - (v / max) * (h - 6)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  const last = values.length - 1
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="viz block" aria-hidden="true">
      <path d={`${d}L${x(last)},${h}L${x(0)},${h}Z`} fill="var(--viz-1)" opacity=".12" />
      <path d={d} fill="none" stroke="var(--viz-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(last)} cy={y(values[last])} r="2.5" fill="var(--viz-1)" />
    </svg>
  )
}
