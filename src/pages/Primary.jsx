import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PRIMARY, primaryUnit, speakerGender } from '../data/primary/index.js'
import { KID_STEPS } from '../lib/quiz.js'
import { Icon, speak, tint } from '../components/ui.jsx'
import { speakDialog, stopSpeaking } from '../lib/voice.js'

const unitLabel = (u) => (u.review ? u.title : u.n ? `Unit ${u.n}` : 'Welcome')
const weekRange = (u) => (u.weeks.length > 1 ? `${u.weeks[0].replace('-hafta', '')}–${u.weeks[u.weeks.length - 1]}` : u.weeks[0])

// 1–4-sinf sahifasi: o'quv rejasi bo'yicha unitlar, har birida 4 ta interaktiv qadam va dars ishlanmasi
export function PrimaryGrade({ g }) {
  const G = PRIMARY[g]
  return (
    <div className="flex flex-col gap-6">
      <GradeNav g={g} />
      <section className="gr-kids">
        <b aria-hidden="true">{g}</b>
        <div className="flex-1 min-w-[240px]">
          <p className="text-sm font-bold uppercase tracking-wide opacity-90">{G.level} · {G.book}</p>
          <h1 className="text-4xl font-bold font-kid">{g}-sinf · English</h1>
          <p className="opacity-80 mt-1 max-w-2xl">{G.profile}</p>
          <p className="opacity-95 mt-1 text-sm">Haftasiga 7 dars × 45 daqiqa · {G.period} · {G.units.filter((u) => !u.review).length} unit + {G.units.filter((u) => u.review).length} takror</p>
        </div>
      </section>

      <Link to="/practice/spelling" className="card p-5 flex flex-wrap items-center gap-4 hover:border-ink transition print:hidden">
        <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl shrink-0" style={{ background: tint('#E8F0FE') }}>🐝</span>
        <span className="flex-1 min-w-[200px]">
          <span className="block text-2xl font-bold font-kid">Spelling</span>
          <span className="block text-muted text-[15px]">So‘zlarni harfma-harf yozishni o‘rganamiz: 9 mavzu, 4 xil o‘yin, katta harflar va ovoz.</span>
        </span>
        <span className="kid-btn h-12 px-5 inline-flex items-center gap-2 bg-sun text-[#0B1020]">Boshlash<Icon name="arrow" size={18} /></span>
      </Link>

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
                  <Link to={`/class/${g}/games/${u.id}`} className="kid-btn h-12 px-5 inline-flex items-center gap-2 bg-sun text-[#0B1020]">🎮 O‘yinlar</Link>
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

// Unit sahifasi: mazmun (so'zlar, grammatika, fonika, chant, hikoya, loyiha). Dars ishlanmalari darslarning o'zida.
export function UnitPlan() {
  const { grade, id } = useParams()
  const g = +grade
  const u = primaryUnit(id)
  if (!u || u.grade !== g) return <Navigate to={`/class/${g || 1}`} />
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link to={`/class/${g}`} className="btn-ghost h-11"><Icon name="arrow" size={16} className="rotate-180" />{g}-sinf darslari</Link>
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
        {!u.review && <div className="flex flex-wrap gap-2 print:hidden">{KID_STEPS.map(([kind, label, ic]) => <Link key={kind} to={`/class/${g}/lesson/${kind}/${u.id}`} className="kid-btn h-11 px-4 bg-white border-2 border-line inline-flex items-center gap-1.5">{ic} {label}</Link>)}<Link to={`/class/${g}/games/${u.id}`} className="kid-btn h-11 px-4 bg-sun text-[#0B1020] inline-flex items-center gap-1.5">🎮 O‘yinlar</Link></div>}
        {u.review && <Link to={`/class/${g}/lesson/krev/${u.id}`} className="kid-btn h-11 px-4 bg-[#7C3AED] text-white inline-flex items-center print:hidden">⭐ Takror testi</Link>}
      </section>

      <UnitContent u={u} />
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
