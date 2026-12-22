import { useState } from 'react'
import { rawToBand, rawForBand, overallBand, bandsNeeded } from '../data/exams.js'

const SK = [['listening', 'Listening'], ['reading', 'Reading'], ['writing', 'Writing'], ['speaking', 'Speaking']]
const BANDS = [9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4.5, 4]

// IELTS band kalkulyatori: (1) natijadan overall, (2) maqsad banddan — har bir ko'nikmadan nima kerak
export default function BandCalculator() {
  const [raw, setRaw] = useState({ listening: 30, reading: 30, writing: 6, speaking: 6 })
  const [target, setTarget] = useState(() => +(localStorage.getItem('zis-ielts-target') || 6.5))
  const [lock, setLock] = useState({ writing: '', speaking: '' })
  const lb = rawToBand(raw.listening, 'listening'), rb = rawToBand(raw.reading, 'reading')
  const bands = [lb, rb, +raw.writing, +raw.speaking]
  const avg = bands.reduce((a, b) => a + b, 0) / 4
  const overall = overallBand(bands)
  const known = Object.fromEntries(Object.entries(lock).filter(([, v]) => v !== '').map(([k, v]) => [k, +v]))
  const need = bandsNeeded(target, known)
  function setT(v) { setTarget(v); localStorage.setItem('zis-ielts-target', v) }
  return (
    <div className="flex flex-col gap-6">
      <div className="card p-6 flex flex-col gap-5">
        <div><h2 className="text-2xl font-bold">Band kalkulyatori</h2><p className="text-muted text-sm">Listening va Reading — 40 tadan to‘g‘ri javoblar soni, Writing va Speaking — band. Jadval taxminiy (Academic).</p></div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[['listening', 'Listening (0–40)', 40, 1, lb], ['reading', 'Reading (0–40)', 40, 1, rb], ['writing', 'Writing band', 9, 0.5, +raw.writing], ['speaking', 'Speaking band', 9, 0.5, +raw.speaking]].map(([k, l, max, step, band]) => (
            <label key={k} className="flex flex-col gap-2 text-sm font-semibold">
              <span className="flex justify-between"><span>{l}: {raw[k]}</span><span className="text-teal">Band {band}</span></span>
              <input type="range" min={0} max={max} step={step} value={raw[k]} onChange={(e) => setRaw({ ...raw, [k]: +e.target.value })} className="accent-[#0F766E]" />
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-muted font-semibold">Umumiy (Overall):</span><span className="font-display text-5xl font-bold">{overall}</span>
          <span className="text-sm text-muted">o‘rtacha {avg.toFixed(2)} → eng yaqin 0.5 ga yaxlitlanadi (x.25 → x.5, x.75 → keyingi butun)</span>
        </div>
      </div>

      <div className="card p-6 flex flex-col gap-5">
        <div><h2 className="text-2xl font-bold">Maqsadga yo‘l</h2><p className="text-muted text-sm">Maqsad bandni tanlang. Writing yoki Speaking bahoingizni bilsangiz kiriting — qolganlaridan nima kerakligini hisoblaymiz.</p></div>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1 text-sm font-semibold">Maqsad overall
            <select className="input h-11 w-32" value={target} onChange={(e) => setT(+e.target.value)}>{BANDS.filter((b) => b >= 4.5).map((b) => <option key={b} value={b}>{b}</option>)}</select>
          </label>
          {['writing', 'speaking'].map((k) => (
            <label key={k} className="flex flex-col gap-1 text-sm font-semibold">{k === 'writing' ? 'Writing (ma’lum bo‘lsa)' : 'Speaking (ma’lum bo‘lsa)'}
              <select className="input h-11 w-40" value={lock[k]} onChange={(e) => setLock({ ...lock, [k]: e.target.value })}><option value="">—</option>{BANDS.map((b) => <option key={b} value={b}>{b}</option>)}</select>
            </label>
          ))}
        </div>
        {need === null ? (
          <p className="text-sm font-semibold text-red-800 bg-red-50 rounded-xl px-3 py-2">Bu bahollar bilan {target} ga yetib bo‘lmaydi — Writing yoki Speaking’ni oshirish kerak.</p>
        ) : (
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]">
            {SK.map(([k, l]) => {
              const b = known[k] ?? need[k]
              const r = (k === 'listening' || k === 'reading') && b != null ? rawForBand(b, k) : null
              return (
                <div key={k} className="rounded-2xl bg-paper p-4 flex flex-col gap-1">
                  <span className="text-sm font-semibold text-muted">{l}</span>
                  <span className="font-display text-3xl font-bold">{b ?? '—'}</span>
                  <span className="text-[13px] text-muted">{known[k] != null ? 'siz kiritgan' : r != null ? `kamida ${r}/40 to‘g‘ri javob` : 'kamida shu band'}</span>
                </div>
              )
            })}
          </div>
        )}
        <details className="rounded-2xl border border-line p-4">
          <summary className="cursor-pointer font-semibold">Band → kerakli to‘g‘ri javoblar jadvali</summary>
          <table className="w-full text-sm mt-3">
            <thead><tr className="text-left text-muted"><th className="py-1">Band</th><th>Listening</th><th>Reading</th></tr></thead>
            <tbody>{BANDS.map((b) => <tr key={b} className={`border-t border-line ${b === target ? 'font-bold text-teal' : ''}`}><td className="py-1">{b}</td><td>{rawForBand(b, 'listening')}+</td><td>{rawForBand(b, 'reading')}+</td></tr>)}</tbody>
          </table>
        </details>
      </div>
    </div>
  )
}
