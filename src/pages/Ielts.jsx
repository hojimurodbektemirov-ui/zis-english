import { useEffect, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import { Icon, Bar, speak } from '../components/ui.jsx'
import { Tabs, QuizBlock, History, SaveStatus, useExamResults } from '../components/ExamKit.jsx'
import { LookupProvider, LookupText, MarkedWords } from '../components/WordLookup.jsx'
import Takeaway, { TakeawayBank } from '../components/Takeaway.jsx'
import { reviewWriting } from '../lib/localAi.js'
import { speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'
import IeltsFull from './IeltsFull.jsx'
import Course from '../components/Course.jsx'
import ListeningWords from '../components/ListeningWords.jsx'
import { IELTS_COURSE } from '../data/course/ielts.js'
import { IELTS_FORMAT, READING, LISTENING, WRITING_T1, WRITING_T2, SPEAKING, USEFUL, rawToBand, overallBand } from '../data/exams.js'

const TABS = [['course', 'Darslar'], ['overview', 'Umumiy'], ['mock', 'To‘liq test'], ['reading', 'Reading'], ['listening', 'Listening'], ['writing', 'Writing'], ['speaking', 'Speaking']]

// IELTS bo'limi — faqat login qilgan foydalanuvchilar uchun (App.jsx dagi RequireLogin)
export default function Ielts() {
  const { user } = useApp()
  const [tab, setTab] = useState('course')
  const [lsub, setLsub] = useState('words')
  const { rows, save, status, error } = useExamResults('ielts')
  return (
    <div className="flex flex-col gap-6">
      <div className="bg-[#E6F6F3] rounded-[28px] p-7 sm:p-9">
        <p className="eyebrow">Academic · tayyorgarlik</p>
        <h1 className="text-4xl sm:text-5xl font-bold"><span className="text-teal">IELTS</span> laboratoriyasi</h1>
        <p className="text-ink/75 mt-2 max-w-2xl">Xush kelibsiz, {user.fullName || user.login}! To‘rt ko‘nikma bo‘yicha mashq qiling — natijalaringiz hisobingizda saqlanadi.</p>
      </div>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      <SaveStatus status={status} error={error} />
      {tab === 'course' && <Course course={IELTS_COURSE} color="#0F766E" soft="#E6F6F3" userId={user.id} />}
      {tab === 'overview' && <Overview rows={rows} />}
      {tab === 'mock' && <IeltsFull save={save} />}
      {tab === 'reading' && <Reading onDone={(s, t, answers) => save({ section: 'reading', label: 'Reading — ' + READING.title, score: s, maxScore: t, details: { answers } })} />}
      {tab === 'listening' && <Tabs tabs={[['words', 'Listening Words'], ['test', 'Section 1 testi']]} value={lsub} onChange={setLsub} />}
      {tab === 'listening' && lsub === 'words' && <ListeningWords />}
      {tab === 'listening' && lsub === 'test' && <Listening onDone={(s, t, answers) => save({ section: 'listening', label: 'Listening — Section 1', score: s, maxScore: t, details: { answers } })} />}
      {tab === 'writing' && <Writing onDone={(task, r, text, prompt) => save({ section: 'writing', label: 'Writing ' + task, band: r.overall, details: { task, prompt, text, criteria: r.criteria, words: r.stats.words } })} />}
      {tab === 'speaking' && <Speaking />}
    </div>
  )
}

function Overview({ rows }) {
  const [raw, setRaw] = useState({ listening: 30, reading: 30, writing: 6, speaking: 6 })
  const lb = rawToBand(raw.listening, 'listening'), rb = rawToBand(raw.reading, 'reading')
  const overall = overallBand([lb, rb, +raw.writing, +raw.speaking])
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
        {IELTS_FORMAT.map(([n, t, q, d]) => (
          <div key={n} className="card p-5 flex flex-col gap-1.5">
            <h2 className="text-xl font-bold">{n}</h2>
            <p className="text-sm font-semibold text-teal">{t} · {q}</p>
            <p className="text-[15px] text-muted leading-relaxed">{d}</p>
          </div>
        ))}
      </div>

      <div className="card p-6 flex flex-col gap-5">
        <div><h2 className="text-2xl font-bold">Band kalkulyatori</h2><p className="text-muted text-sm">Listening va Reading — 40 tadan to‘g‘ri javoblar soni. Jadval taxminiy (Academic).</p></div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[['listening', 'Listening (0–40)', 40, 1, lb], ['reading', 'Reading (0–40)', 40, 1, rb], ['writing', 'Writing band', 9, 0.5, +raw.writing], ['speaking', 'Speaking band', 9, 0.5, +raw.speaking]].map(([k, l, max, step, band]) => (
            <label key={k} className="flex flex-col gap-2 text-sm font-semibold">
              <span className="flex justify-between"><span>{l}: {raw[k]}</span><span className="text-teal">Band {band}</span></span>
              <input type="range" min={0} max={max} step={step} value={raw[k]} onChange={(e) => setRaw({ ...raw, [k]: +e.target.value })} className="accent-[#0F766E]" />
            </label>
          ))}
        </div>
        <div className="flex items-baseline gap-3"><span className="text-muted font-semibold">Umumiy (Overall):</span><span className="font-display text-5xl font-bold">{overall}</span></div>
      </div>

      <div className="card p-6 flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Foydali iboralar</h2>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[180px_1fr]">
          {USEFUL.map(([a, b]) => [<dt key={a} className="font-semibold">{a}</dt>, <dd key={a + 'd'} className="text-muted">{b}</dd>])}
        </dl>
      </div>
      <History rows={rows} />
    </div>
  )
}

function Reading({ onDone }) {
  const [start] = useState(Date.now())
  const [done, setDone] = useState(false)
  const [sec, setSec] = useState(0)
  useEffect(() => { const t = setInterval(() => setSec(Math.round((Date.now() - start) / 1000)), 1000); return () => clearInterval(t) }, [start])
  return (
    <LookupProvider>
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <article className="card p-6 sm:p-8 flex-1 min-w-0 lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-110px)] lg:overflow-y-auto">
          <p className="eyebrow mb-1">Reading passage · tavsiya: 20 daqiqa · {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</p>
          <h2 className="text-3xl font-bold mb-1">{READING.title}</h2>
          <p className="text-sm text-muted mb-4">Notanish so‘zni bosing — tarjimasi chiqadi va so‘z qizil bilan belgilanadi.</p>
          {READING.paragraphs.map(([k, p]) => <p key={k} className="leading-relaxed mb-4 text-[16px]"><strong className="mr-2 text-teal">{k}</strong><LookupText text={p} /></p>)}
        </article>
        <div className="lg:w-[460px] w-full flex flex-col gap-3">
          <p className="text-sm text-muted">1–5: TRUE — matnga mos, FALSE — matnga zid, NOT GIVEN — matnda ma’lumot yo‘q.</p>
          <QuizBlock questions={READING.questions} onDone={(...a) => { setDone(true); onDone(...a) }} />
          {done && <Takeaway title={READING.title} questions={READING.questions} lines={READING.paragraphs} />}
          <MarkedWords />
        </div>
      </div>
    </LookupProvider>
  )
}

function Listening({ onDone }) {
  const [playing, setPlaying] = useState(false)
  const [plays, setPlays] = useState(0)
  const [showScript, setShowScript] = useState(false)
  const [done, setDone] = useState(false)
  const ok = ttsSupported()
  useEffect(() => () => stopSpeaking(), [])
  function play() { speakDialog(LISTENING.script, { onEnd: () => setPlaying(false) }); setPlaying(true); setPlays((p) => p + 1) }
  function stop() { stopSpeaking(); setPlaying(false) }
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-6 flex flex-wrap items-center gap-5">
        <button onClick={playing ? stop : play} disabled={!ok} className="w-20 h-20 rounded-full bg-teal text-white grid place-items-center shadow-chunk disabled:opacity-40" aria-label={playing ? 'To‘xtatish' : 'Audioni eshitish'}>
          <Icon name={playing ? 'x' : 'speaker'} size={36} />
        </button>
        <div className="flex-1 min-w-[220px]">
          <h2 className="text-2xl font-bold">{LISTENING.title}</h2>
          <p className="text-muted text-[15px]">Avval savollarni o‘qing, keyin tinglang. Haqiqiy imtihonda audio faqat <strong>bir marta</strong> eshittiriladi. {plays > 0 && `Eshitildi: ${plays} marta.`}</p>
          {!ok && <p className="text-sm text-red-700 mt-1">Brauzeringiz ovozli o‘qishni qo‘llamaydi — Chrome yoki Edge’dan foydalaning.</p>}
        </div>
        <button className="btn-ghost h-10" onClick={() => setShowScript(!showScript)}>{showScript ? 'Matnni yashirish' : 'Matnni ko‘rish'}</button>
      </div>
      {showScript && <div className="card p-6 flex flex-col gap-1.5 text-[15px]">{LISTENING.script.map(([w, l], i) => <p key={i}><strong className="text-teal mr-2">{LISTENING.names[w]}:</strong>{l}</p>)}</div>}
      <p className="text-sm text-muted">1–4: bitta so‘z yoki raqam yozing.</p>
      <QuizBlock questions={LISTENING.questions} onDone={(...a) => { setDone(true); onDone(...a) }} />
      {done && <Takeaway title={LISTENING.title} questions={LISTENING.questions} lines={LISTENING.script} audio />}
    </div>
  )
}

function Writing({ onDone }) {
  const [task, setTask] = useState('t1')
  const [t2, setT2] = useState(0)
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const min = task === 't1' ? WRITING_T1.minWords : 250
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  function check() { const r = reviewWriting(text, min); setRes(r); onDone(task === 't1' ? 'Task 1' : 'Task 2', r, text, task === 't1' ? WRITING_T1.prompt : WRITING_T2[t2]) }
  function pick(k, i = 0) { setTask(k); setT2(i); setRes(null); setText('') }
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="flex-1 min-w-0 card p-6 flex flex-col gap-4 w-full">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => pick('t1')} className={`chip h-9 ${task === 't1' ? 'bg-ink text-white' : 'bg-paper'}`}>Task 1 · grafik</button>
          {WRITING_T2.map((_, i) => <button key={i} onClick={() => pick('t2', i)} className={`chip h-9 ${task === 't2' && t2 === i ? 'bg-ink text-white' : 'bg-paper'}`}>Task 2 · {i + 1}</button>)}
        </div>
        <div className="bg-paper rounded-2xl p-4 leading-relaxed">
          <strong className="block text-[13px] text-muted mb-1">{task === 't1' ? 'TASK 1 · 20 daqiqa · kamida 150 so‘z' : 'TASK 2 · 40 daqiqa · kamida 250 so‘z'}</strong>
          {task === 't1' ? WRITING_T1.prompt : WRITING_T2[t2]}
        </div>
        {task === 't1' && <Chart />}
        <TakeawayBank text={text} />
        <label htmlFor="ielts-essay" className="font-semibold text-sm">Javobingiz</label>
        <textarea id="ielts-essay" value={text} onChange={(e) => setText(e.target.value)} rows={12} className="w-full rounded-2xl border border-line p-4 text-[16px] leading-relaxed outline-none focus:border-indigo resize-y" placeholder="Inglizcha yozing. Xatboshilar orasida bo‘sh qator qoldiring." />
        <div className="flex flex-wrap justify-between items-center gap-3">
          <span className={`font-semibold text-sm ${words >= min ? 'text-green-700' : 'text-muted'}`}>{words} / {min} so‘z</span>
          <button onClick={check} disabled={words < 50} className="btn-indigo"><Icon name="check" />Tekshirish</button>
        </div>
      </div>
      <div className="lg:w-[360px] w-full card p-6 flex flex-col gap-4">
        {!res ? (
          <><h2 className="font-bold text-lg">Baholash mezonlari</h2>{['Task Achievement / Response', 'Coherence & Cohesion', 'Lexical Resource', 'Grammatical Range & Accuracy'].map((x) => <p key={x} className="text-[15px] text-muted">{x}</p>)}<p className="text-[13px] text-muted">Avtomatik baho taxminiy — qoidalar asosida. Aniq baho uchun o‘qituvchingizga ko‘rsating.</p></>
        ) : (
          <>
            <div className="flex justify-between items-baseline"><h2 className="font-bold text-lg">Taxminiy band</h2><span className="font-display text-5xl font-bold">{res.overall}</span></div>
            {res.criteria.map((c) => <div key={c.name} className="flex flex-col gap-1"><div className="flex justify-between text-sm"><span>{c.name}</span><strong>{c.score}</strong></div><Bar pct={(c.score / 9) * 100} h={6} color="#0F766E" /></div>)}
            {res.mistakes.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">XATOLAR</p>{res.mistakes.map((m, i) => <p key={i} className="text-sm"><s className="text-red-700">{m.bad}</s> → <strong className="text-green-700">{m.good}</strong> — {m.why}</p>)}</div>}
            {res.tips.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">TAVSIYALAR</p>{res.tips.map((t, i) => <p key={i} className="text-sm">{t}</p>)}</div>}
          </>
        )}
      </div>
    </div>
  )
}

function Chart() {
  const max = 160
  return (
    <figure className="rounded-2xl border border-line p-4" aria-label="Muzeylarga tashrif buyuruvchilar soni, ming kishi">
      <figcaption className="text-sm font-semibold mb-3">Visitors to three museums (thousands)</figcaption>
      <div className="flex items-end gap-6 h-[180px] pl-8 relative">
        {[0, 50, 100, 150].map((t) => <span key={t} className="absolute left-0 text-[11px] text-muted" style={{ bottom: (t / max) * 180 - 6 }}>{t}</span>)}
        {WRITING_T1.years.map((y, yi) => (
          <div key={y} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div className="flex items-end gap-1 h-full">
              {WRITING_T1.series.map(([n, c, v]) => <div key={n} title={`${n} ${y}: ${v[yi]}`} className="w-5 sm:w-7 rounded-t" style={{ height: `${(v[yi] / max) * 100}%`, background: c }} />)}
            </div>
            <span className="text-[13px] font-semibold">{y}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 mt-3 text-[13px]">
        {WRITING_T1.series.map(([n, c, v]) => <span key={n} className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: c }} />{n} ({v.join(' → ')})</span>)}
      </div>
    </figure>
  )
}

function Speaking() {
  const [part, setPart] = useState(1)
  const [phase, setPhase] = useState(null) // 'prep' | 'talk'
  const [left, setLeft] = useState(0)
  const timer = useRef(null)
  useEffect(() => () => clearInterval(timer.current), [])
  function run(kind) {
    clearInterval(timer.current)
    setPhase(kind); setLeft(kind === 'prep' ? 60 : 120)
    timer.current = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(timer.current); if (kind === 'prep') { speak('Please start speaking now.'); setTimeout(() => run('talk'), 600) } else { setPhase('done'); speak('Thank you.') } return 0 }
      return s - 1
    }), 1000)
  }
  return (
    <div className="flex flex-col gap-5">
      <Tabs tabs={[[1, 'Part 1'], [2, 'Part 2'], [3, 'Part 3']]} value={part} onChange={setPart} />
      {part === 1 && (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
          {SPEAKING.part1.map(([t, qs]) => (
            <div key={t} className="card p-5 flex flex-col gap-3">
              <h2 className="text-xl font-bold">{t}</h2>
              {qs.map((q) => <button key={q} onClick={() => speak(q)} className="text-left flex gap-2 text-[15px] hover:text-teal"><Icon name="speaker" size={16} className="mt-0.5 shrink-0" />{q}</button>)}
            </div>
          ))}
          <p className="text-sm text-muted">Har bir savolga 2–3 gap bilan javob bering: javob + sabab + misol.</p>
        </div>
      )}
      {part === 2 && (
        <div className="card p-6 sm:p-8 flex flex-col gap-4 max-w-2xl">
          <p className="eyebrow">Cue card · 1 daqiqa tayyorgarlik, 2 daqiqa nutq</p>
          <h2 className="text-2xl font-bold">{SPEAKING.part2.title}</h2>
          <p className="font-semibold">You should say:</p>
          <ul className="list-disc pl-6 flex flex-col gap-1">{SPEAKING.part2.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <button className="btn-dark" onClick={() => run('prep')}><Icon name="clock" />{phase ? 'Qaytadan' : 'Boshlash'}</button>
            {phase && phase !== 'done' && <span className="font-display text-4xl font-bold" aria-live="polite">{phase === 'prep' ? 'Tayyorgarlik' : 'Gapiring'} · {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
            {phase === 'done' && <span className="chip bg-green-100 text-green-800">Vaqt tugadi — barakalla!</span>}
          </div>
        </div>
      )}
      {part === 3 && (
        <div className="card p-6 flex flex-col gap-3 max-w-2xl">
          <h2 className="text-xl font-bold">Muhokama savollari</h2>
          {SPEAKING.part3.map((q) => <button key={q} onClick={() => speak(q)} className="text-left flex gap-2 hover:text-teal"><Icon name="speaker" size={16} className="mt-1 shrink-0" />{q}</button>)}
          <p className="text-sm text-muted">Part 3 da fikringizni chuqurroq asoslang: umumlashtiring, taqqoslang, kelajak haqida taxmin qiling.</p>
        </div>
      )}
    </div>
  )
}
