import { useEffect, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import { api, MODE } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { WRITING_TASKS, SPEAKING, GRAMMAR } from '../data/content.js'
import { scoreSpeech } from '../lib/localAi.js'
import { Icon, Bar, speak, shuffle } from '../components/ui.jsx'

const TABS = [['writing', 'AI Writing'], ['speaking', 'AI Speaking'], ['mock', 'Mock test'], ['progress', 'Ball prognozi']]

export default function Exam() {
  const [tab, setTab] = useState('writing')
  return (
    <div className="flex flex-col gap-6">
      <div><p className="eyebrow">8–11-sinf · Multilevel va IELTS</p><h1 className="text-4xl font-bold">Imtihon laboratoriyasi</h1></div>
      <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start flex-wrap">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`h-11 px-4 rounded-xl font-semibold ${tab === k ? 'bg-ink text-white' : 'text-muted'}`}>{l}</button>)}
      </div>
      {tab === 'writing' && <Writing />}
      {tab === 'speaking' && <Speaking />}
      {tab === 'mock' && <Mock />}
      {tab === 'progress' && <Progress />}
    </div>
  )
}

function Writing() {
  const { award, daily } = useApp()
  const [task, setTask] = useState(WRITING_TASKS[0]); const [text, setText] = useState(''); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const used = daily?.counts?.ai || 0
  async function check() {
    setBusy(true)
    const r = await api.aiReview('writing', { text, minWords: task.minWords, prompt: task.prompt, exam: task.exam })
    setRes(r); setBusy(false)
    await award({ activity: 'ai', accuracy: Math.min(1, r.overall / 9 + 0.2), ref: 'ai-w-' + task.id + '-' + words, topic: 'Writing' })
  }
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="flex-1 min-w-0 card p-6 flex flex-col gap-4 w-full">
        <div className="flex flex-wrap gap-2">{WRITING_TASKS.map((t) => <button key={t.id} onClick={() => { setTask(t); setRes(null) }} className={`chip h-9 ${t.id === task.id ? 'bg-ink text-white' : 'bg-paper'}`}>{t.title}</button>)}</div>
        <div className="bg-paper rounded-2xl p-4 leading-relaxed"><strong className="block text-[13px] text-muted mb-1">{task.title.toUpperCase()} · kamida {task.minWords} so‘z</strong>{task.prompt}</div>
        <label htmlFor="essay" className="font-semibold text-sm">Javobingiz</label>
        <textarea id="essay" value={text} onChange={(e) => setText(e.target.value)} rows={12} className="w-full rounded-2xl border border-line p-4 text-[16px] leading-relaxed outline-none focus:border-indigo resize-y" placeholder="Inglizcha yozing. Xatboshilar orasida bo‘sh qator qoldiring." />
        <div className="flex flex-wrap justify-between items-center gap-3">
          <span className={`font-semibold text-sm ${words >= task.minWords ? 'text-green-700' : 'text-muted'}`}>{words} / {task.minWords} so‘z</span>
          <button onClick={check} disabled={busy || words < 50 || used >= 3} className="btn-indigo"><Icon name="check" />{busy ? 'Tekshirilmoqda…' : used >= 3 ? 'Bugungi limit (3)' : 'AI bilan tekshirish'}</button>
        </div>
        {words > 0 && words < 50 && <p className="text-sm text-amber-900 bg-amber-50 rounded-xl px-3 py-2">Baholash uchun kamida 50 so‘z.</p>}
      </div>
      <div className="lg:w-[380px] w-full card p-6 flex flex-col gap-4">
        {!res ? (
          <><h2 className="font-bold text-lg">Nimalar baholanadi</h2>{['Task Response — savolga to‘liq javob', 'Coherence & Cohesion — mantiq, bog‘lovchilar', 'Lexical Resource — so‘z boyligi', 'Grammatical Range & Accuracy'].map((x) => <p key={x} className="text-[15px] text-muted">{x}</p>)}<p className="text-[13px] text-muted">{MODE === 'supabase' ? 'Baholovchi: Claude (server).' : 'Demo rejimda oflayn baholovchi ishlaydi — Claude ulanganda aniqroq bo‘ladi.'}</p></>
        ) : (
          <>
            <div className="flex justify-between items-baseline"><h2 className="font-bold text-lg">Baho</h2><span className="font-display text-5xl font-bold">{res.overall}</span></div>
            {res.criteria.map((c) => <div key={c.name} className="flex flex-col gap-1"><div className="flex justify-between text-sm"><span>{c.name}</span><strong>{c.score}</strong></div><Bar pct={(c.score / 9) * 100} h={6} /></div>)}
            {res.mistakes?.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">XATOLAR</p>{res.mistakes.map((m, i) => <p key={i} className="text-sm"><s className="text-red-700">{m.bad}</s> → <strong className="text-green-700">{m.good}</strong> — {m.why}</p>)}</div>}
            {res.tips?.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">TAVSIYALAR</p>{res.tips.map((t, i) => <p key={i} className="text-sm">{t}</p>)}</div>}
            {res.source === 'offline' && <p className="text-[12px] text-muted">Oflayn baholash — taxminiy.</p>}
          </>
        )}
      </div>
    </div>
  )
}

function Speaking() {
  const { award } = useApp()
  const [s, setS] = useState(SPEAKING[0]); const [rec, setRec] = useState(false); const [res, setRes] = useState(null); const [heard, setHeard] = useState(''); const [sel, setSel] = useState(null); const [err, setErr] = useState('')
  const recRef = useRef(null); const t0 = useRef(0)
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

  function start() {
    setErr(''); setRes(null)
    if (!SR) { setErr('Brauzeringiz nutqni tanimaydi. Chrome yoki Edge’da oching.'); return }
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1
    r.onresult = async (e) => {
      const alt = e.results[0][0]; setHeard(alt.transcript)
      const out = scoreSpeech(s.text, alt.transcript, alt.confidence || 0.8, (Date.now() - t0.current) / 1000)
      setRes(out)
      const saved = await api.aiReview('speaking', { text: alt.transcript, target: s.text, result: out })
      await award({ activity: 'ai', accuracy: out.pronunciation / 100, ref: 'ai-s-' + s.id, topic: 'Speaking' })
      if (saved && saved.words) setRes(saved)
    }
    r.onerror = (e) => setErr(e.error === 'not-allowed' ? 'Mikrofonga ruxsat bering.' : 'Ovoz eshitilmadi, qayta urinib ko‘ring.')
    r.onend = () => setRec(false)
    recRef.current = r; t0.current = Date.now(); r.start(); setRec(true)
  }
  const tip = sel && s.tips[sel.toLowerCase().replace(/[^a-z]/g, '')]
  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="flex-1 min-w-0 card p-6 sm:p-8 flex flex-col gap-6 w-full">
        <div className="flex flex-wrap gap-2">{SPEAKING.map((x, i) => <button key={x.id} onClick={() => { setS(x); setRes(null); setSel(null) }} className={`chip h-9 ${x.id === s.id ? 'bg-ink text-white' : 'bg-paper'}`}>Gap {i + 1}</button>)}</div>
        <p className="text-muted text-sm">Gapni ovoz chiqarib o‘qing. So‘ng so‘zni bosib maslahatni ko‘ring.</p>
        <p className="flex flex-wrap gap-x-3 gap-y-2 font-display text-3xl sm:text-4xl font-semibold leading-snug">
          {(res ? res.words : s.text.split(' ').map((raw) => ({ raw }))).map((w, i) => (
            <button key={i} onClick={() => setSel(w.raw)} className={`rounded-md px-1 ${sel === w.raw ? 'bg-blue-50' : ''} ${w.q === 'good' ? 'border-b-[3px] border-green-700' : w.q === 'fair' ? 'border-b-[3px] border-dotted border-amber-700 text-amber-900' : w.q === 'bad' ? 'border-b-[3px] border-red-700 text-red-700' : ''}`}>{w.raw}</button>
          ))}
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          <button onClick={rec ? () => recRef.current?.stop() : start} aria-label={rec ? 'To‘xtatish' : 'Gapirish'} className={`w-20 h-20 rounded-full grid place-items-center text-white ${rec ? 'bg-red-700 animate-pulse' : 'bg-ink'}`}><Icon name="mic" size={32} /></button>
          <div><p className="font-semibold">{rec ? 'Tinglayapman…' : 'Mikrofonni bosing'}</p>{heard && <p className="text-sm text-muted">Eshitildi: “{heard}”</p>}</div>
          <button onClick={() => speak(s.text)} className="btn-ghost ml-auto"><Icon name="speaker" />Namuna</button>
        </div>
        {err && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
        <div className="flex gap-4 flex-wrap text-[13px] text-muted"><span className="flex items-center gap-2"><span className="w-5 border-b-[3px] border-green-700" />yaxshi</span><span className="flex items-center gap-2"><span className="w-5 border-b-[3px] border-dotted border-amber-700" />yaxshilash mumkin</span><span className="flex items-center gap-2"><span className="w-5 border-b-[3px] border-red-700" />xato</span></div>
      </div>
      <div className="lg:w-[340px] w-full flex flex-col gap-4">
        <div className="card p-5 grid grid-cols-3 gap-2 text-center">
          {[['Talaffuz', res?.pronunciation], ['Ravonlik', res?.fluency], ['To‘liqlik', res?.completeness]].map(([l, v]) => <div key={l}><p className="font-display text-3xl font-bold">{v != null ? v + '%' : '—'}</p><p className="text-[13px] text-muted">{l}</p></div>)}
        </div>
        <div className="rounded-3xl bg-blue-50 p-6 flex flex-col gap-2">
          <p className="text-[13px] font-bold text-blue-900">MASLAHAT</p>
          {tip ? <><p className="font-display text-2xl font-bold">{sel.replace(/[.,]/g, '')} <span className="text-blue-800 font-medium">{tip[0]}</span></p><p className="text-[15px]">{tip[1]}</p></> : <p className="text-[15px]">Qiyin so‘zni bosing: {Object.keys(s.tips).join(', ')}.</p>}
          {sel && <button onClick={() => speak(sel.replace(/[.,]/g, ''))} className="btn bg-white text-blue-900 h-11 self-start"><Icon name="speaker" size={18} />Tinglash</button>}
        </div>
      </div>
    </div>
  )
}

const PASSAGE = {
  text: `Every spring, the city of Samarkand welcomes thousands of visitors to its historic squares. Many come to see the famous blue domes of the Registan, but in recent years a new kind of tourist has appeared: students. Universities now organise short summer courses where young people from different countries study the history of the Silk Road and practise languages with local families. Organisers say the courses are popular because they combine learning with real experience. However, some residents worry that the old streets are becoming too crowded, and the city is now planning new rules to protect its oldest buildings.`,
  qs: [
    { prompt: 'What is the new type of tourist mentioned?', options: ['Business travellers', 'Students', 'Families with children', 'Historians'], answer: 1 },
    { prompt: 'What do the summer courses teach?', options: ['Cooking and art', 'Silk Road history and languages', 'Architecture only', 'Sports'], answer: 1 },
    { prompt: 'Why are the courses popular, according to organisers?', options: ['They are free', 'They are short', 'They combine learning with real experience', 'They are online'], answer: 2 },
    { prompt: 'What are some residents worried about?', options: ['Noise at night', 'Crowded old streets', 'High prices', 'Bad weather'], answer: 1 },
  ],
}
const LISTEN = [
  { say: 'The library opens at nine thirty on weekdays.', prompt: 'When does the library open?', options: ['9:00', '9:30', '10:30', '9:13'], answer: 1 },
  { say: 'Please bring your passport and two photos to the meeting.', prompt: 'What should you bring?', options: ['Passport and two photos', 'Passport only', 'Two photos and a pen', 'A ticket'], answer: 0 },
  { say: 'The train to Bukhara leaves from platform four.', prompt: 'Which platform?', options: ['2', '14', '4', '40'], answer: 2 },
  { say: 'I would prefer tea without sugar, thank you.', prompt: 'What does the speaker want?', options: ['Coffee with sugar', 'Tea with sugar', 'Tea without sugar', 'Water'], answer: 2 },
]
const toBand = (p) => (p >= 0.95 ? 8.5 : p >= 0.88 ? 8 : p >= 0.8 ? 7.5 : p >= 0.72 ? 7 : p >= 0.63 ? 6.5 : p >= 0.54 ? 6 : p >= 0.45 ? 5.5 : p >= 0.35 ? 5 : 4.5)
const toCefr = (p) => (p >= 0.9 ? 'C1' : p >= 0.72 ? 'B2' : p >= 0.5 ? 'B1' : p >= 0.3 ? 'A2' : 'A1')

function Mock() {
  const { award, daily } = useApp()
  const [exam, setExam] = useState('ielts'); const [step, setStep] = useState(0); const [ans, setAns] = useState({}); const [out, setOut] = useState(null)
  const gram = useRef(shuffle(GRAMMAR.exam).slice(0, 4))
  const used = daily?.counts?.mock || 0
  const sections = [
    { name: 'Listening', items: LISTEN },
    { name: 'Reading', items: PASSAGE.qs, passage: PASSAGE.text },
    { name: 'Grammar & Vocabulary', items: gram.current },
  ]
  async function finish() {
    const pct = (s) => sections[s].items.filter((q, k) => ans[s + '-' + k] === q.answer).length / sections[s].items.length
    const L = pct(0), R = pct(1), G = pct(2)
    const reviews = []
    const W = Math.min(1, 0.45 + G * 0.45), S = Math.min(1, 0.4 + (L + G) * 0.3)
    const m = exam === 'ielts'
      ? { exam, listening: toBand(L), reading: toBand(R), writing: toBand(W), speaking: toBand(S) }
      : { exam: 'multilevel', listening: Math.round(L * 75), reading: Math.round(R * 75), writing: Math.round(W * 75), speaking: Math.round(S * 75) }
    m.overall = exam === 'ielts' ? Math.round(((m.listening + m.reading + m.writing + m.speaking) / 4) * 2) / 2 : Math.round((m.listening + m.reading + m.writing + m.speaking) / 4)
    await api.saveMock(m)
    const r = await award({ activity: 'mock', accuracy: Math.round(((L + R + G) / 3) * 100) / 100, ref: 'mock-' + E.dayOf(), topic: 'Reading' })
    setOut({ m, r, L, R, G, reviews })
  }
  if (out) return (
    <div className="card p-8 flex flex-col gap-5">
      <h2 className="text-3xl font-bold">Natija: {out.m.overall}{exam === 'multilevel' ? ` / 75 · ${toCefr(out.m.overall / 75)}` : ' band'}</h2>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(160px,100%),1fr))]">{['listening', 'reading', 'writing', 'speaking'].map((k) => <div key={k} className="bg-paper rounded-2xl p-4"><p className="text-sm text-muted capitalize">{k}</p><p className="font-display text-3xl font-bold">{out.m[k]}</p></div>)}</div>
      <p className="text-sm text-muted">Writing va Speaking bu mini-mockda grammatika va tinglash natijasidan taxmin qilinadi. Aniq baho uchun AI Writing va AI Speaking bo‘limlaridan foydalaning.</p>
      {out.r.ok ? <p className="font-semibold">+{out.r.xp} XP · +{out.r.coins} tanga</p> : <p>{out.r.reason}</p>}
    </div>
  )
  if (step === 0 && !Object.keys(ans).length && used >= 1) return <div className="card p-8">Bugungi mock (1 marta/kun) bajarilgan. Ertaga yana!</div>
  const sec = sections[step]
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3 items-center">
        <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl">{[['ielts', 'IELTS'], ['multilevel', 'Multilevel']].map(([k, l]) => <button key={k} role="tab" aria-selected={exam === k} onClick={() => setExam(k)} className={`h-10 px-4 rounded-xl font-semibold ${exam === k ? 'bg-ink text-white' : 'text-muted'}`}>{l}</button>)}</div>
        <span className="text-sm text-muted">Bo‘lim {step + 1}/3 · {sec.name}</span>
      </div>
      <div className="card p-6 flex flex-col gap-5">
        {sec.passage && <p className="bg-paper rounded-2xl p-5 leading-relaxed text-[16px]">{sec.passage}</p>}
        {sec.items.map((q, k) => (
          <fieldset key={k} className="flex flex-col gap-2">
            <legend className="font-semibold mb-1 flex items-center gap-2">{k + 1}. {q.prompt}{q.say && <button type="button" onClick={() => speak(q.say, 'en-GB', 0.9)} className="text-indigo inline-flex items-center gap-1 text-sm" aria-label="Audio"><Icon name="speaker" size={18} />Tinglash</button>}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{q.options.map((o, j) => <label key={j} className={`flex items-center gap-3 border-2 rounded-xl px-4 py-3 cursor-pointer ${ans[step + '-' + k] === j ? 'border-indigo bg-indigo-soft' : 'border-line'}`}><input type="radio" name={step + '-' + k} className="accent-indigo" checked={ans[step + '-' + k] === j} onChange={() => setAns({ ...ans, [step + '-' + k]: j })} />{o}</label>)}</div>
          </fieldset>
        ))}
        <div className="flex justify-between">
          <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Orqaga</button>
          {step < 2 ? <button className="btn-dark" onClick={() => setStep(step + 1)}>Keyingi bo‘lim</button> : <button className="btn-lime" onClick={finish}>Yakunlash</button>}
        </div>
      </div>
    </div>
  )
}

function Progress() {
  const [mocks, setMocks] = useState([]); const [target, setTarget] = useState(7)
  useEffect(() => { api.mocks().then((m) => setMocks(m.filter((x) => x.exam === 'ielts'))) }, [])
  const pred = E.predictScore(mocks, 'ielts')
  const pts = [...mocks].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  const W = 640, H = 220, pad = 30
  const y = (v) => H - pad - ((v - 4) / 5) * (H - pad * 2)
  const x = (i) => pad + (pts.length > 1 ? (i / (pts.length - 1)) * (W - pad * 2) : (W - pad * 2) / 2)
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
        <div className="card p-6"><p className="text-sm text-muted">Hozirgi darajangiz (prognoz)</p><p className="font-display text-5xl font-bold">{pred ?? '—'}</p><p className="text-sm text-muted">oxirgi 5 mock, yangisi og‘irroq</p></div>
        <div className="card p-6"><label className="text-sm text-muted" htmlFor="tg">Maqsad</label><select id="tg" value={target} onChange={(e) => setTarget(+e.target.value)} className="input mt-2">{[5.5, 6, 6.5, 7, 7.5, 8].map((v) => <option key={v}>{v}</option>)}</select></div>
        <div className="card p-6"><p className="text-sm text-muted">Maqsadgacha</p><p className="font-display text-5xl font-bold">{pred != null ? Math.max(0, target - pred).toFixed(1) : '—'}</p></div>
      </div>
      <div className="card p-6 overflow-x-auto">
        <h2 className="font-bold text-lg mb-3">Progress grafigi (IELTS band)</h2>
        {pts.length === 0 ? <p className="text-muted">Hali mock yo‘q — “Mock test” bo‘limidan boshlang.</p> : (
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]" role="img" aria-label="Mock natijalari grafigi">
            {[4, 5, 6, 7, 8, 9].map((v) => <g key={v}><line x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="#E4E7EF" /><text x={4} y={y(v) + 4} fontSize="11" fill="#5B6478">{v}</text></g>)}
            <line x1={pad} x2={W - pad} y1={y(target)} y2={y(target)} stroke="#15803D" strokeDasharray="6 6" strokeWidth="2" />
            <text x={W - pad} y={y(target) - 6} fontSize="12" fill="#15803D" textAnchor="end">maqsad {target}</text>
            <polyline fill="none" stroke="#4338CA" strokeWidth="3" points={pts.map((p, i) => `${x(i)},${y(p.overall)}`).join(' ')} />
            {pts.map((p, i) => <g key={p.id}><circle cx={x(i)} cy={y(p.overall)} r="6" fill="#4338CA" /><text x={x(i)} y={y(p.overall) - 12} fontSize="12" textAnchor="middle" fontWeight="700">{p.overall}</text></g>)}
          </svg>
        )}
      </div>
    </div>
  )
}
