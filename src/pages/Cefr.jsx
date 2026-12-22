import { useMemo, useState } from 'react'
import { Icon, Bar, shuffle } from '../components/ui.jsx'
import { Tabs, History, SaveStatus, useExamResults } from '../components/ExamKit.jsx'
import { useApp } from '../App.jsx'
import Course from '../components/Course.jsx'
import SpeakingGuide from '../components/SpeakingGuide.jsx'
import { CEFR_SPEAKING_GUIDE } from '../data/speakingGuides.js'
import { CEFR_COURSE } from '../data/course/cefr.js'
import { CEFR_LEVELS, PLACEMENT, placementLevel, MULTILEVEL } from '../data/exams.js'

// CEFR bo'limi — faqat login qilgan foydalanuvchilar uchun
export default function Cefr() {
  const { user } = useApp()
  const [tab, setTab] = useState('course')
  const { rows, save, status, error } = useExamResults('cefr')
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-[#FFF1EC] rounded-[28px] p-7 sm:p-9">
        <p className="eyebrow">Common European Framework of Reference</p>
        <h1 className="text-4xl sm:text-5xl font-bold"><span className="text-flame">CEFR</span> darajalari</h1>
        <p className="text-ink/75 mt-2 max-w-2xl">A1 dan C2 gacha — har bir darajada nimalarni bilish kerakligi va darajangizni aniqlash testi.</p>
      </div>
      <Tabs tabs={[['course', 'Darslar'], ['levels', 'Darajalar'], ['test', 'Daraja testi'], ['speaking', 'Speaking'], ['multilevel', 'Multilevel']]} value={tab} onChange={setTab} />
      {tab === 'course' && <Course course={CEFR_COURSE} color="#C2410C" soft="#FFF1EC" userId={user.id} />}
      {tab === 'levels' && <Levels />}
      {tab === 'test' && <Placement onDone={(n, lvl, byLevel) => save({ section: 'placement', label: `Daraja testi · ${n}/${PLACEMENT.length}`, score: n, maxScore: PLACEMENT.length, level: lvl, details: { byLevel } })} />}
      <SaveStatus status={status} error={error} />
      {tab === 'speaking' && <SpeakingGuide guide={CEFR_SPEAKING_GUIDE} color="#C2410C" soft="#FFF1EC" />}
      {tab === 'multilevel' && <Multilevel />}
      <History rows={rows} />
    </div>
  )
}

function Levels() {
  const [open, setOpen] = useState('B1')
  return (
    <div className="flex flex-col gap-3">
      {CEFR_LEVELS.map((l) => (
        <div key={l.id} className="card overflow-hidden">
          <button onClick={() => setOpen(open === l.id ? null : l.id)} aria-expanded={open === l.id} className="w-full p-5 flex items-center gap-4 text-left">
            <span className="w-14 h-14 rounded-2xl grid place-items-center font-display text-xl font-bold shrink-0" style={{ background: l.color, color: l.id === 'B2' ? '#0B1020' : '#fff' }}>{l.id}</span>
            <span className="flex-1"><span className="block font-bold text-lg">{l.name}</span><span className="block text-muted text-[15px]">{l.desc}</span></span>
            <Icon name="arrow" className={`transition shrink-0 ${open === l.id ? 'rotate-90' : ''}`} />
          </button>
          {open === l.id && (
            <div className="px-5 pb-5 grid gap-5 sm:grid-cols-2">
              <div><p className="eyebrow mb-2">Men qila olaman</p><ul className="flex flex-col gap-1.5">{l.can.map((c) => <li key={c} className="flex gap-2"><Icon name="check" size={18} className="text-green-700 shrink-0 mt-0.5" />{c}</li>)}</ul></div>
              <div><p className="eyebrow mb-2">Grammatika</p><div className="flex flex-wrap gap-2">{l.grammar.map((g) => <span key={g} className="chip bg-paper">{g}</span>)}</div></div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function Placement({ onDone }) {
  const [seed, setSeed] = useState(0)
  const qs = useMemo(() => PLACEMENT.map((q) => ({ ...q, options: shuffle(q.options) })), [seed]) // eslint-disable-line
  const [i, setI] = useState(0)
  const [ans, setAns] = useState([])
  const done = i >= qs.length
  const correct = ans.filter((a, k) => a === qs[k].answer).length
  const lvl = placementLevel(correct)
  function choose(o) {
    const next = [...ans, o]; setAns(next)
    if (i + 1 >= qs.length) {
      const n = next.filter((a, k) => a === qs[k].answer).length
      const byLevel = Object.fromEntries(CEFR_LEVELS.map((x) => [x.id, qs.filter((q, k) => q.level === x.id && next[k] === q.answer).length]))
      onDone(n, placementLevel(n), byLevel)
    }
    setI(i + 1)
  }
  if (done) {
    const L = CEFR_LEVELS.find((x) => x.id === lvl)
    const byLevel = CEFR_LEVELS.map((x) => ({ id: x.id, n: qs.filter((q, k) => q.level === x.id && ans[k] === q.answer).length, t: qs.filter((q) => q.level === x.id).length }))
    return (
      <div className="card p-8 flex flex-col gap-5 max-w-2xl">
        <p className="eyebrow">Natija</p>
        <div className="flex items-center gap-5">
          <span className="w-24 h-24 rounded-3xl grid place-items-center font-display text-4xl font-bold text-white pop" style={{ background: L.color }}>{lvl}</span>
          <div><h2 className="text-3xl font-bold">{L.name}</h2><p className="text-muted">{correct} / {qs.length} to‘g‘ri · taxminiy daraja</p></div>
        </div>
        <p className="leading-relaxed">{L.desc}</p>
        <div className="flex flex-col gap-2">{byLevel.map((b) => <div key={b.id} className="flex items-center gap-3 text-sm"><span className="w-8 font-bold">{b.id}</span><div className="flex-1"><Bar pct={(b.n / b.t) * 100} h={8} color="#C2410C" /></div><span className="w-10 text-right">{b.n}/{b.t}</span></div>)}</div>
        <p className="text-[13px] text-muted">Bu qisqa grammatika va lug‘at testi. Rasmiy sertifikat uchun to‘rt ko‘nikma (tinglash, o‘qish, yozish, gapirish) tekshiriladi.</p>
        <button className="btn-dark self-start" onClick={() => { setSeed(seed + 1); setI(0); setAns([]) }}>Qayta topshirish</button>
      </div>
    )
  }
  const q = qs[i]
  return (
    <div className="card p-6 sm:p-8 flex flex-col gap-5 max-w-2xl">
      <div className="flex items-center gap-4"><div className="flex-1"><Bar pct={(i / qs.length) * 100} color="#C2410C" h={10} /></div><span className="font-semibold text-muted">{i + 1}/{qs.length}</span></div>
      <p className="text-muted text-sm">Bo‘sh joyga mos variantni tanlang. Savollar asta-sekin qiyinlashadi.</p>
      <p className="font-display text-2xl sm:text-3xl font-bold">{q.prompt}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {q.options.map((o) => <button key={o} onClick={() => choose(o)} className="min-h-[56px] rounded-2xl border-2 border-line bg-white hover:border-ink px-4 py-3 text-lg font-semibold text-left">{o}</button>)}
      </div>
    </div>
  )
}

function Multilevel() {
  return (
    <div className="card p-6 sm:p-8 flex flex-col gap-4 max-w-2xl">
      <h2 className="text-2xl font-bold">Multilevel (CEFR) imtihoni</h2>
      <p className="leading-relaxed text-ink/80">O‘zbekistonda o‘tkaziladigan milliy CEFR imtihoni. To‘rt ko‘nikma — Listening, Reading, Writing, Speaking — tekshiriladi va natija 75 ballik shkalada beriladi.</p>
      <table className="w-full text-left text-[15px]">
        <thead><tr className="border-b border-line"><th className="py-2">Ball</th><th className="py-2">Daraja</th></tr></thead>
        <tbody>{MULTILEVEL.map(([a, b]) => <tr key={a} className="border-b border-line last:border-0"><td className="py-2 font-semibold">{a}</td><td className="py-2">{b}</td></tr>)}</tbody>
      </table>
      <p className="text-[13px] text-muted">Shkala taxminiy — imtihondan oldin rasmiy manbadan tekshiring.</p>
    </div>
  )
}
