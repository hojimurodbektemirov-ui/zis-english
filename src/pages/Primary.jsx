import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PRIMARY, ASSESSMENT, RESOURCES, primaryUnit, lessonPlans, speakerGender } from '../data/primary/index.js'
import { KID_STEPS } from '../lib/quiz.js'
import { Icon, speak } from '../components/ui.jsx'
import { Tabs } from '../components/ExamKit.jsx'
import { speakDialog, stopSpeaking } from '../lib/voice.js'
import { GRADE_STYLE } from '../components/PublicLayout.jsx'

const unitLabel = (u) => (u.review ? u.title : u.n ? `Unit ${u.n}` : 'Welcome')
const weekRange = (u) => (u.weeks.length > 1 ? `${u.weeks[0].replace('-hafta', '')}–${u.weeks[u.weeks.length - 1]}` : u.weeks[0])

// 1–4-sinf sahifasi: o'quv rejasi bo'yicha unitlar, har birida 4 ta interaktiv qadam va dars ishlanmasi
export function PrimaryGrade({ g }) {
  const G = PRIMARY[g]
  const st = GRADE_STYLE(g)
  return (
    <div className="flex flex-col gap-6">
      <GradeNav g={g} />
      <section className={`${st.bg} rounded-[28px] p-7 sm:p-9 flex flex-wrap items-end gap-6`}>
        <span className={`font-display text-[96px] leading-[.85] font-bold tracking-[-0.05em] ${st.num}`}>{g}</span>
        <div className="flex-1 min-w-[240px]">
          <p className="text-sm font-bold uppercase tracking-wide opacity-70">{G.level} · {G.book}</p>
          <h1 className="text-4xl font-bold font-kid">{g}-sinf · English</h1>
          <p className="opacity-80 mt-1 max-w-2xl">{G.profile}</p>
          <p className="opacity-80 mt-1 text-sm">Haftasiga 7 dars × 45 daqiqa · {G.period} · {G.units.filter((u) => !u.review).length} unit + {G.units.filter((u) => u.review).length} takror</p>
        </div>
        <Link to={`/class/${g}/plan`} className="btn-dark"><Icon name="book" size={18} />Yillik ish reja</Link>
      </section>

      <ol className="flex flex-col gap-4">
        {G.units.map((u) => (
          <li key={u.id} className={`card p-5 sm:p-6 flex flex-col gap-4 ${u.review ? 'bg-[#F5F3FF] border-[#DDD6FE]' : ''}`}>
            <div className="flex flex-wrap items-start gap-4">
              <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl shrink-0" style={{ background: u.color + '33' }}>{u.emoji}</span>
              <div className="flex-1 min-w-[220px]">
                <p className="text-[13px] font-bold uppercase tracking-wide text-muted">{unitLabel(u)} · {weekRange(u)}</p>
                <h2 className="text-2xl font-bold leading-tight font-kid">{u.title}</h2>
                <p className="text-muted text-[15px]">{u.outcome}</p>
              </div>
              <Link to={`/class/${g}/unit/${u.id}`} className="btn-ghost h-11"><Icon name="book" size={17} />Dars ishlanmasi</Link>
            </div>
            {u.review ? (
              <div className="flex flex-wrap gap-2 items-center">
                <Link to={`/class/${g}/lesson/krev/${u.id}`} className="kid-btn bg-[#7C3AED] text-white h-12 px-5 inline-flex items-center gap-2">⭐ Takror testi</Link>
                <span className="text-sm text-muted">Qamraydi: {u.sources.map((s) => s.title).join(', ')}</span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {KID_STEPS.map(([kind, label, ic], k) => (
                    <Link key={kind} to={`/class/${g}/lesson/${kind}/${u.id}`} className={`kid-btn h-12 px-5 inline-flex items-center gap-2 ${k === 0 ? 'bg-grass text-white' : 'bg-white border-2 border-line text-ink'}`}>{ic} {label}</Link>
                  ))}
                </div>
                <ul className="flex flex-wrap gap-2" aria-label="So‘zlar">
                  {u.words.map((w) => (
                    <li key={w.en}><button onClick={() => speak(w.en)} title="Tinglash" className="h-10 pl-2.5 pr-3 rounded-xl bg-paper hover:bg-indigo-soft flex items-center gap-2 text-[15px]"><span className="text-xl">{w.pic}</span><strong>{w.en}</strong><span className="text-muted">— {w.uz}</span></button></li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ol>
      <p className="text-[13px] text-muted">Unitlar ketma-ketligi va til mavzulari maktab o‘quv rejasiga ({G.book} kurs xaritasi) mos. Hikoyalar, chantlar va mashqlar — ZIS English platformasining o‘z materiali; darslik sahifalari bilan birga ishlatiladi.</p>
    </div>
  )
}

function GradeNav({ g }) {
  return (
    <nav aria-label="Sinflar" className="flex gap-1.5 overflow-x-auto pb-1 print:hidden">
      {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
        <Link key={n} to={`/class/${n}`} aria-current={n === g ? 'page' : undefined} className={`shrink-0 h-10 min-w-10 px-3 rounded-xl grid place-items-center font-semibold ${n === g ? 'bg-ink text-white' : 'bg-white border border-line text-muted hover:text-ink'}`}>{n}</Link>
      ))}
    </nav>
  )
}

// Yillik ish reja (course map) — o'qituvchi uchun, chop etish mumkin
export function YearPlan() {
  const g = +useParams().grade
  const G = PRIMARY[g]
  if (!G) return <Navigate to={`/class/${g || 1}`} />
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link to={`/class/${g}`} className="btn-ghost h-11"><Icon name="arrow" size={16} className="rotate-180" />{g}-sinf darslari</Link>
        <div className="flex-1" />
        <button className="btn-dark h-11" onClick={() => window.print()}>Chop etish / PDF</button>
      </div>
      <header>
        <p className="eyebrow">Yillik ish reja · {G.level}</p>
        <h1 className="text-4xl font-bold">{g}-sinf ingliz tili</h1>
        <p className="text-muted mt-1">{G.book} · haftasiga 7 dars × 45 daqiqa = 315 daqiqa · {G.period}</p>
      </header>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Yil yakunidagi natijalar</h2>
        <ul className="list-disc pl-5 flex flex-col gap-1">{G.goals.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Haftalik darslar taqsimoti</h2>
        <table className="w-full text-[15px]"><thead><tr className="text-left text-muted"><th className="py-1 pr-3">Dars</th><th className="pr-3">Manba</th><th>45 daqiqalik fokus</th></tr></thead>
          <tbody>{G.week.map(([src, f], k) => <tr key={k} className="border-t border-line"><td className="py-2 pr-3 font-bold">{k + 1}</td><td className="pr-3 whitespace-nowrap">{src}</td><td>{f}</td></tr>)}</tbody></table>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Kurs xaritasi</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-[14px]">
          <thead><tr className="text-left text-muted"><th className="py-1 pr-3">Hafta</th><th className="pr-3">Unit / mavzu</th><th className="pr-3">Til va ko‘nikmalar</th><th>O‘quvchi natijasi</th></tr></thead>
          <tbody>{G.units.map((u) => (
            <tr key={u.id} className={`border-t border-line align-top ${u.review ? 'bg-[#F5F3FF]' : ''}`}>
              <td className="py-2 pr-3 whitespace-nowrap">{weekRange(u)}</td>
              <td className="pr-3"><Link to={`/class/${g}/unit/${u.id}`} className="font-semibold text-indigo">{u.emoji} {unitLabel(u)}{u.review ? '' : `: ${u.title}`}</Link></td>
              <td className="pr-3">{u.review ? 'Oldingi unitlar: lug‘at, grammatika, tinglash, o‘qish, fonika' : `${u.words.slice(0, 4).map((w) => w.en).join(', ')}…; ${u.grammar.map((x) => x.t).join('; ')}; ${u.phonics.sound}`}</td>
              <td>{u.outcome}</td>
            </tr>))}</tbody>
        </table></div>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Baholash rejasi</h2>
        <table className="w-full text-[15px]"><tbody>{ASSESSMENT.map(([w, t]) => <tr key={w} className="border-t border-line align-top"><td className="py-2 pr-4 font-semibold whitespace-nowrap">{w}</td><td>{t}</td></tr>)}</tbody></table>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Qo‘shimcha tinglash va o‘qish manbalari</h2>
        <ul className="flex flex-col gap-2">{RESOURCES.map(([n, d, url]) => <li key={n}><a href={url} target="_blank" rel="noreferrer" className="font-semibold text-indigo">{n}</a> — <span className="text-muted">{d}</span></li>)}</ul>
        <p className="text-sm text-muted">O‘qituvchi uchun: qisqa, vizual, joriy unit mavzusiga bog‘langan materiallarni tanlang. Yozish talablarini yoshga moslang; tushunishni ko‘rsatish yoki og‘zaki javob berishga ruxsat bering.</p>
      </section>
    </div>
  )
}

// Unit sahifasi: mazmun (so'zlar, grammatika, fonika, chant, hikoya, loyiha) + haftalik dars ishlanmalari
export function UnitPlan() {
  const { grade, id } = useParams()
  const g = +grade
  const u = primaryUnit(id)
  const [tab, setTab] = useState('plans')
  const [week, setWeek] = useState(0)
  const [open, setOpen] = useState(0)
  if (!u || u.grade !== g) return <Navigate to={`/class/${g || 1}`} />
  const plans = lessonPlans(g, id)
  const P = plans[week]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link to={`/class/${g}`} className="btn-ghost h-11"><Icon name="arrow" size={16} className="rotate-180" />{g}-sinf darslari</Link>
        <Link to={`/class/${g}/plan`} className="btn-ghost h-11">Yillik reja</Link>
        <div className="flex-1" />
        <button className="btn-dark h-11" onClick={() => window.print()}>Chop etish / PDF</button>
      </div>
      <section className="rounded-[28px] p-7 flex flex-wrap items-center gap-5" style={{ background: u.color + '26' }}>
        <span className="text-[72px] leading-none">{u.emoji}</span>
        <div className="flex-1 min-w-[240px]">
          <p className="text-sm font-bold uppercase tracking-wide text-muted">{g}-sinf · {unitLabel(u)} · {weekRange(u)}</p>
          <h1 className="text-4xl font-bold font-kid">{u.title}</h1>
          <p className="mt-1">{u.outcome}</p>
        </div>
        {!u.review && <div className="flex flex-wrap gap-2 print:hidden">{KID_STEPS.map(([kind, label, ic]) => <Link key={kind} to={`/class/${g}/lesson/${kind}/${u.id}`} className="kid-btn h-11 px-4 bg-white border-2 border-line inline-flex items-center gap-1.5">{ic} {label}</Link>)}</div>}
        {u.review && <Link to={`/class/${g}/lesson/krev/${u.id}`} className="kid-btn h-11 px-4 bg-[#7C3AED] text-white inline-flex items-center print:hidden">⭐ Takror testi</Link>}
      </section>

      <div className="print:hidden"><Tabs tabs={[['plans', 'Dars ishlanmalari'], ['content', 'Unit mazmuni']]} value={tab} onChange={setTab} /></div>

      {tab === 'content' && <UnitContent u={u} />}
      {tab === 'plans' && P && (
        <div className="flex flex-col gap-4">
          {plans.length > 1 && <div className="print:hidden"><Tabs tabs={plans.map((p, k) => [k, p.week])} value={week} onChange={(k) => { setWeek(k); setOpen(0) }} /></div>}
          <p className="text-muted">{P.week}: 7 ta dars × 45 daqiqa. Darsni bosib batafsil ishlanmani oching.</p>
          {P.lessons.map((L, k) => (
            <article key={k} className="card overflow-hidden">
              <button className="w-full text-left p-5 flex flex-wrap items-center gap-3" onClick={() => setOpen(open === k ? -1 : k)} aria-expanded={open === k}>
                <span className="w-11 h-11 rounded-xl bg-ink text-white grid place-items-center font-display font-bold">{L.n}</span>
                <span className="flex-1 min-w-[200px]"><span className="block text-[13px] text-muted font-semibold uppercase tracking-wide">{L.slot[0]} · 45 daqiqa</span><strong className="text-lg">{L.title}</strong></span>
                <Icon name="arrow" size={18} className={`transition print:hidden ${open === k ? 'rotate-90' : ''}`} />
              </button>
              <div className={`px-5 pb-5 flex-col gap-4 ${open === k ? 'flex' : 'hidden print:flex'}`}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><h3 className="font-bold mb-1">Maqsadlar</h3><ul className="list-disc pl-5 text-[15px]">{L.aims.map((a) => <li key={a}>{a}</li>)}</ul></div>
                  <div><h3 className="font-bold mb-1">Jihozlar</h3><ul className="list-disc pl-5 text-[15px]">{L.materials.map((a) => <li key={a}>{a}</li>)}</ul></div>
                </div>
                <table className="w-full text-[15px]">
                  <thead><tr className="text-left text-muted"><th className="py-1 pr-3 w-16">Vaqt</th><th className="pr-3 w-44">Bosqich</th><th>O‘qituvchi va o‘quvchilar faoliyati</th></tr></thead>
                  <tbody>{L.stages.map((s) => (
                    <tr key={s.name} className="border-t border-line align-top"><td className="py-2 pr-3 font-semibold whitespace-nowrap">{s.min} daq</td><td className="py-2 pr-3 font-semibold">{s.name}</td><td className="py-2"><ul className="list-disc pl-5">{s.steps.map((x) => <li key={x}>{x}</li>)}</ul></td></tr>
                  ))}</tbody>
                </table>
                <div className="grid gap-3 sm:grid-cols-3 text-[15px]">
                  <div className="bg-paper rounded-xl p-3"><h3 className="font-bold">Farqlash</h3><ul className="list-disc pl-5">{L.diff.map((d) => <li key={d}>{d}</li>)}</ul></div>
                  <div className="bg-paper rounded-xl p-3"><h3 className="font-bold">Baholash</h3><p>{L.assess}</p></div>
                  <div className="bg-paper rounded-xl p-3"><h3 className="font-bold">Uy vazifasi</h3><p>{L.hw}</p></div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function UnitContent({ u }) {
  const [playing, setPlaying] = useState(false)
  if (u.review) return (
    <section className="card p-6 flex flex-col gap-3">
      <h2 className="text-2xl font-bold">Takrorlanadigan mavzular</h2>
      {u.sources.map((s) => <p key={s.id}><strong>{s.emoji} {s.title}</strong> — {s.grammar.map((x) => x.t).join('; ')}</p>)}
    </section>
  )
  function playStory() {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    setPlaying(true)
    speakDialog(u.story.text.map(([w, t]) => [speakerGender(w), t]), { onEnd: () => setPlaying(false) })
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card p-6 flex flex-col gap-3 lg:col-span-2">
        <h2 className="text-2xl font-bold">So‘zlar</h2>
        <ul className="flex flex-wrap gap-2">{u.words.map((w) => <li key={w.en}><button onClick={() => speak(w.en)} className="h-11 pl-2.5 pr-3 rounded-xl bg-paper hover:bg-indigo-soft flex items-center gap-2"><span className="text-2xl">{w.pic}</span><strong>{w.en}</strong><span className="text-muted">— {w.uz}</span></button></li>)}</ul>
        {u.days && <p className="text-[15px]"><strong>Hafta kunlari:</strong> {u.days.join(', ')}</p>}
        {u.months && <p className="text-[15px]"><strong>Oylar:</strong> {u.months.join(', ')}</p>}
      </section>
      <section className="card p-6 flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Grammatika</h2>
        {u.grammar.map((x) => (
          <div key={x.t} className="flex flex-col gap-1.5">
            <h3 className="font-bold text-lg">{x.t}</h3>
            <p className="text-muted text-[15px]">{x.uz}</p>
            <ul className="flex flex-col gap-1">{x.ex.map((e) => <li key={e}><button onClick={() => speak(e)} className="text-left inline-flex items-center gap-2 hover:text-indigo"><Icon name="speaker" size={15} className="text-muted" />{e}</button></li>)}</ul>
          </div>
        ))}
      </section>
      <section className="card p-6 flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Fonika va chant</h2>
        <p><strong>{u.phonics.sound}</strong>: {u.phonics.words.map((w) => <button key={w} onClick={() => speak(w.split(' — ')[0])} className="chip bg-paper mr-1.5 mb-1.5">{w}</button>)}</p>
        <div className="bg-[#FFF7E8] rounded-2xl p-4">
          <button onClick={() => speak(u.chant.join(' '))} className="font-semibold text-indigo inline-flex items-center gap-2 mb-2"><Icon name="speaker" size={16} />Chantni tinglash</button>
          {u.chant.map((l) => <p key={l} className="font-kid text-lg">{l}</p>)}
        </div>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <div className="flex items-center gap-3"><button onClick={playStory} className="w-11 h-11 rounded-full bg-sky text-white grid place-items-center" aria-label="Hikoyani tinglash"><Icon name={playing ? 'x' : 'speaker'} size={22} /></button><h2 className="text-2xl font-bold">📖 {u.story.title}</h2></div>
        {u.story.text.map(([w, t], k) => <p key={k}><strong className="text-teal mr-1.5">{w}:</strong>{t}</p>)}
        <h3 className="font-bold mt-2">Savollar</h3>
        <ol className="list-decimal pl-5">{u.story.q.map(([q, o, a]) => <li key={q}>{q} <span className="text-muted">— {o[a]}</span></li>)}</ol>
      </section>
      <section className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Loyiha{u.writing ? ' va yozish' : ''}</h2>
        <p>{u.project}</p>
        {u.writing && <p><strong>Yozma ish:</strong> {u.writing}</p>}
        <h3 className="font-bold mt-2">Gap andozalari (mashq uchun)</h3>
        <ul className="list-disc pl-5">{u.order.map((o) => <li key={o}>{o}.</li>)}</ul>
      </section>
    </div>
  )
}
