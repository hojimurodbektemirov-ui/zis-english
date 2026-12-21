import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { buildLesson } from '../lib/quiz.js'
import { Icon, Bar, speak, shuffle, tone } from '../components/ui.jsx'
import { speakDialog, stopSpeaking } from '../lib/voice.js'
import { speakerGender, lessonGuide } from '../data/primary/index.js'
import Koko from '../components/Koko.jsx'

export default function Lesson() {
  const { kind, id, grade: gradeParam } = useParams()
  const [sp] = useSearchParams()
  const hwId = sp.get('hw')
  const { user, award } = useApp()
  const nav = useNavigate()
  // Ochiq dars (/class/:grade/...) — login shart emas; XP faqat kirgan o'quvchiga yoziladi
  const open = !!gradeParam
  const grade = open ? +gradeParam : E.learnGrade(user)
  const back = open ? `/class/${grade}` : '/app/learn'
  // XP: o'quvchi, ustoz va admin uchun (ota-ona va mehmon — natija saqlanmaydi)
  const isStudent = E.EARNS_XP(user?.role)
  const kid = E.bandOf(grade) === 'kids'
  const lesson = useMemo(() => buildLesson(kind, id, grade), [kind, id, grade])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)
  const [result, setResult] = useState(null)
  const [text, setText] = useState('')
  const [built, setBuilt] = useState([])
  const [matchState, setMatchState] = useState({ sel: null, done: [], wrong: null, mistakes: 0 })
  const startedAt = useRef(Date.now())
  // 1–4-sinf: dars ishlanmasi dars ichida — avval isinish/taqdimot, keyin mashq, oxirida "I can" va uy vazifasi
  const guide = useMemo(() => (kid && lesson?.unit ? lessonGuide(kind, id) : null), [kid, lesson, kind, id])
  const [started, setStarted] = useState(false)
  const [selfCheck, setSelfCheck] = useState(null)

  const q = lesson?.questions[i]
  useEffect(() => { if (q?.say && q.kind === 'listen') setTimeout(() => speak(q.say), 250) }, [i]) // eslint-disable-line
  if (!lesson) return <div className="card p-8">Dars topilmadi. <Link className="text-indigo font-semibold" to={back}>Darslarga qaytish</Link></div>
  const total = lesson.questions.length
  const gamesTo = kind !== 'krev' && (open ? `/class/${grade}/games/${id}` : `/app/games/${id}`)
  if (guide && !started) return <KidIntro u={lesson.unit} kind={kind} guide={guide} teacher={user?.role !== 'student'} back={back} onStart={() => { stopSpeaking(); startedAt.current = Date.now(); setStarted(true) }} />

  const isRight = () => q.kind === 'spell' ? text.trim().toLowerCase() === q.answerText.toLowerCase() : q.kind === 'order' ? built.map((k) => q.tiles[k]).join(' ') === q.answerText : picked === q.answer
  async function check() {
    const ok = isRight()
    setChecked(true)
    if (ok) setScore((s) => s + 1)
    if (q.key && isStudent) api.reviewWord(q.key, ok).catch(() => {})
    if ((q.sayOk || q.say) && ok) speak(q.sayOk || q.say)
  }
  async function next() {
    stopSpeaking()
    if (i + 1 < total) { setI(i + 1); setPicked(null); setChecked(false); setText(''); setBuilt([]); setMatchState({ sel: null, done: [], wrong: null, mistakes: 0 }); return }
    const acc = Math.round((score / total) * 100) / 100
    if (!isStudent) { setResult({ ok: false, guest: true, acc }); return }
    const r = await award({ activity: 'lesson', accuracy: acc, ref: lesson.ref, topic: lesson.topic })
    if (hwId) await api.submitHomework(hwId, Math.round(acc * 100)).catch(() => {})
    setResult({ ...r, acc })
  }

  if (result) {
    const pct = Math.round(result.acc * 100)
    return (
      <div className={`card p-8 sm:p-12 flex flex-col items-center text-center gap-4 ${kid ? 'font-kid' : ''}`}>
        {kid ? <Koko size={150} mood={pct >= 60 ? 'wow' : 'sad'} className="pop" /> : <span className="w-20 h-20 rounded-full bg-lime grid place-items-center pop"><Icon name="check" size={40} /></span>}
        <h1 className="text-4xl font-bold">{pct === 100 ? 'Mukammal!' : pct >= 60 ? 'Barakalla!' : 'Yaxshi urinish!'}</h1>
        <p className="text-muted text-lg">{score} / {total} to‘g‘ri · {pct}% · {Math.round((Date.now() - startedAt.current) / 1000)} soniya</p>
        {result.guest
          ? <p className="text-muted max-w-md">Bu ochiq dars — natija saqlanmaydi. XP, tanga va reyting uchun <Link to="/login" className="text-indigo font-semibold">hisobingiz bilan kiring</Link>.</p>
          : result.ok ? <p className="font-display text-3xl font-bold">+{result.xp} XP · +{result.coins} tanga</p> : <p className="text-muted">{result.reason}</p>}
        {hwId && <p className="chip bg-green-100 text-green-800">Uy vazifasi topshirildi</p>}
        {guide && (
          <div className="w-full max-w-md flex flex-col gap-3 mt-2 text-left">
            <div className="rounded-2xl border-2 border-line p-4 flex flex-col items-center gap-2">
              <p className="font-bold text-center">Bugungi darsni qanday o‘zlashtirdingiz?</p>
              <div className="flex gap-3" role="radiogroup" aria-label="O‘zini baholash">
                {SELF.map(([e, en, tip], k) => (
                  <button key={en} role="radio" aria-checked={selfCheck === k} onClick={() => { setSelfCheck(k); speak(en) }} className={`kid-btn h-16 px-4 flex flex-col items-center leading-tight ${selfCheck === k ? 'bg-sky text-white' : 'bg-white border-2 border-line text-ink'}`}><span className="text-2xl">{e}</span><span className="text-sm">{en}</span></button>
                ))}
              </div>
              {selfCheck != null && <p className="text-[15px] text-center">{SELF[selfCheck][2]}</p>}
            </div>
            <p className="rounded-2xl bg-paper p-4 text-[15px]"><strong>🏠 Uy vazifasi:</strong> {guide.hw}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-3 justify-center mt-2">
          <button className="btn-ghost" onClick={() => window.location.reload()}>Qayta ishlash</button>
          {guide && gamesTo && <Link className="kid-btn bg-sun text-[#0B1020] h-12 px-6 inline-flex items-center" to={gamesTo}>🎮 O‘yinlar</Link>}
          <button className="btn-dark" onClick={() => nav(back)}>Keyingi dars</button>
        </div>
      </div>
    )
  }

  const canCheck = q.kind === 'order' ? built.length === q.tiles.length : q.kind === 'spell' ? text.trim().length > 0 : q.kind === 'match' ? matchState.done.length === q.pairs.length : picked !== null
  const ok = checked && (q.kind === 'match' ? true : isRight())

  return (
    <div className={`flex flex-col gap-6 max-w-[760px] mx-auto ${kid ? 'font-kid' : ''}`}>
      <div className="flex items-center gap-4">
        <Link to={back} aria-label="Darsdan chiqish" className="w-11 h-11 rounded-full grid place-items-center hover:bg-white"><Icon name="x" /></Link>
        <div className="flex-1"><Bar pct={(i / total) * 100} color={kid ? '#18794E' : '#4338CA'} h={14} /></div>
        <span className="font-semibold text-muted">{i + 1}/{total}</span>
      </div>
      <p className="text-muted font-semibold">{lesson.title}</p>

      <div className="card p-6 sm:p-8 flex flex-col gap-6">
        {q.kind === 'picture' && <div className="text-[96px] leading-none text-center" aria-label="rasm">{q.prompt}</div>}
        {q.kind === 'listen' && (
          <button onClick={() => speak(q.say)} className="self-center w-28 h-28 rounded-full bg-sky text-white grid place-items-center shadow-[0_6px_0_#1D5FD1] active:translate-y-1" aria-label="Qayta tinglash"><Icon name="speaker" size={48} /></button>
        )}
        {(q.kind === 'mcq' || q.kind === 'spell') && (
          <div className="text-center">
            {q.sub && <p className="text-muted font-semibold mb-2">{q.sub}</p>}
            <p className="font-display text-3xl sm:text-4xl font-bold">{q.prompt}</p>
            {q.say && q.kind === 'mcq' && <button onClick={() => speak(q.say)} className="mt-3 text-indigo font-semibold inline-flex items-center gap-2"><Icon name="speaker" size={18} />Tinglash</button>}
          </div>
        )}
        {q.passage && <StoryPanel key={i} passage={q.passage} />}
        {q.kind === 'order' && <OrderTask q={q} built={built} setBuilt={setBuilt} checked={checked} />}
        {q.kind !== 'mcq' && q.kind !== 'spell' && q.kind !== 'match' && q.kind !== 'order' && <p className="text-center text-muted font-semibold">{q.sub || q.prompt}</p>}

        {q.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
            {q.options.map((o, k) => {
              const state = !checked ? (picked === k ? 'sel' : '') : k === q.answer ? 'right' : picked === k ? 'wrong' : ''
              return (
                <button key={k} role="radio" aria-checked={picked === k} disabled={checked} onClick={() => { setPicked(k); if (q.kind === 'listen' || kid) speak(o.label) }}
                  className={`min-h-[60px] rounded-2xl border-2 px-4 py-3 text-lg font-semibold text-left flex items-center gap-3 transition ${state === 'sel' ? 'border-indigo bg-indigo-soft' : state === 'right' ? 'border-green-600 bg-green-50' : state === 'wrong' ? 'border-red-500 bg-red-50 shake' : 'border-line bg-white hover:border-ink'}`}>
                  {o.pic && <span className="text-3xl">{o.pic}</span>}{o.label}
                </button>
              )
            })}
          </div>
        )}

        {q.kind === 'spell' && (
          <div className="flex flex-col gap-2">
            <label htmlFor="sp" className="sr-only">Javob</label>
            <input id="sp" autoFocus disabled={checked} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && text.trim() && !checked) check() }} className="input h-14 text-xl text-center font-semibold" placeholder="inglizcha yozing" autoComplete="off" />
          </div>
        )}

        {q.kind === 'match' && <MatchGame pairs={q.pairs} state={matchState} setState={setMatchState} />}
      </div>

      <div className={`rounded-3xl p-5 flex flex-wrap items-center gap-4 ${!checked ? 'bg-transparent' : ok ? 'bg-green-100' : 'bg-red-100'}`} aria-live="polite">
        {checked && <div className="flex-1 min-w-[200px]"><p className={`font-bold text-lg ${ok ? 'text-green-800' : 'text-red-800'}`}>{ok ? 'To‘g‘ri!' : 'Noto‘g‘ri'}</p>{q.explain && <p className="text-[15px] text-ink/80">{q.explain}</p>}</div>}
        {!checked && <div className="flex-1" />}
        {!checked
          ? <button className={kid ? 'kid-btn bg-grass text-white h-14 px-8 text-lg' : 'btn-dark h-14 px-8'} disabled={!canCheck} onClick={() => { if (q.kind === 'match') { setChecked(true); setScore((s) => s + (matchState.mistakes === 0 ? 1 : 0.5)) } else check() }}>Tekshirish</button>
          : <button autoFocus className={kid ? 'kid-btn bg-sun text-ink h-14 px-8 text-lg' : 'btn-indigo h-14 px-8'} onClick={next}>{i + 1 < total ? 'Davom etish' : 'Yakunlash'}</button>}
      </div>
    </div>
  )
}

// Hikoya paneli: matn + diktor ovozida tinglash (birinchi savolda ochiq)
function StoryPanel({ passage }) {
  const [open, setOpen] = useState(!!passage.open)
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => stopSpeaking(), [])
  const names = [...new Set(passage.lines.map(([w]) => w))]
  function play() {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    setPlaying(true)
    speakDialog(passage.lines.map(([w, t]) => [speakerGender(w), t]), { onEnd: () => setPlaying(false) })
  }
  return (
    <div className="rounded-2xl bg-[#FFF7E8] p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={play} className="w-12 h-12 rounded-full bg-sky text-white grid place-items-center shrink-0" aria-label={playing ? 'To‘xtatish' : 'Hikoyani tinglash'}><Icon name={playing ? 'x' : 'speaker'} size={24} /></button>
        <strong className="flex-1 text-lg">📖 {passage.title}</strong>
        <button className="py-2 text-indigo font-semibold text-sm" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Matnni yashirish' : 'Matnni ko‘rsatish'}</button>
      </div>
      {open && <div className="flex flex-col gap-1.5 text-[16px] leading-relaxed">{passage.lines.map(([w, t], k) => <p key={k}><strong className="mr-1.5" style={{ color: tone(['#1D4ED8', '#B91C1C', '#15803D', '#7C3AED', '#B45309'][names.indexOf(w) % 5]) }}>{w}:</strong>{t}</p>)}</div>}
    </div>
  )
}

// So'zlardan gap tuzish (Duolingo uslubida): pastdagi so'zlarni bosib tartib bilan qo'yish
function OrderTask({ q, built, setBuilt, checked }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-muted font-semibold">{q.prompt}</p>
      <div className="min-h-[64px] rounded-2xl border-2 border-dashed border-line p-3 flex flex-wrap gap-2 items-center" aria-label="Tuzilgan gap">
        {built.map((k, j) => <button key={j} disabled={checked} onClick={() => setBuilt(built.filter((_, x) => x !== j))} className="h-12 px-4 rounded-xl bg-indigo-soft font-semibold text-lg">{q.tiles[k]}</button>)}
        {!built.length && <span className="text-muted">So‘zlarni bosing…</span>}
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {q.tiles.map((t, k) => <button key={k} disabled={checked || built.includes(k)} onClick={() => { speak(t); setBuilt([...built, k]) }} className="h-12 px-4 rounded-xl border-2 border-line bg-white font-semibold text-lg disabled:opacity-30">{t}</button>)}
      </div>
    </div>
  )
}

// Moslashtirish: sudrab tashlash yoki bosib tanlash (planshet va klaviatura uchun)
function MatchGame({ pairs, state, setState }) {
  const words = useMemo(() => shuffle(pairs), [pairs])
  const pics = useMemo(() => shuffle(pairs), [pairs])
  function place(target) {
    const w = state.sel; if (!w) return
    if (w === target) { speak(w); setState({ ...state, sel: null, done: [...state.done, w], wrong: null }) }
    else setState({ ...state, wrong: target, mistakes: state.mistakes + 1 })
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {pics.map((p) => {
          const done = state.done.includes(p.en)
          return (
            <button key={p.en} onClick={() => place(p.en)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); place(p.en) }} aria-label={`Rasm: ${p.uz}`}
              className={`rounded-2xl border-[3px] min-h-[130px] flex flex-col items-center justify-center gap-2 ${done ? 'border-green-600 bg-green-50' : state.wrong === p.en ? 'border-red-500 bg-red-50 shake' : 'border-dashed border-line bg-white'}`}>
              <span className="text-5xl">{p.pic || '❓'}</span>
              <span className={`font-kid font-bold text-lg ${done ? 'text-green-800' : 'text-muted'}`}>{done ? p.en : '?'}</span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-3 justify-center p-4 bg-[#FFF7E8] rounded-2xl">
        {words.filter((w) => !state.done.includes(w.en)).map((w) => (
          <button key={w.en} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', w.en); setState({ ...state, sel: w.en, wrong: null }) }} onClick={() => { speak(w.en); setState({ ...state, sel: w.en, wrong: null }) }}
            className={`kid-btn h-14 px-6 text-xl ${state.sel === w.en ? 'bg-sky text-white' : 'bg-white text-ink border-2 border-line'}`}>{w.en}</button>
        ))}
        {state.done.length === pairs.length && <p className="font-kid font-semibold text-green-800 text-lg">Hammasi topildi!</p>}
      </div>
    </div>
  )
}

const SELF = [['👍', 'I can!', 'Zo‘r! Endi o‘yinlarda mustahkamlang.'], ['👌', 'Almost', 'Yaxshi! Yana bir marta mashq qiling.'], ['🤔', 'Not yet', 'Hechqisi yo‘q — darsni qayta ishlab ko‘ring.']]
const INTRO = { kids: ['🖼️', 'Yangi so‘zlar', 'Rasmni bosing, tinglang va takrorlang!'], ksent: ['🧩', 'Gap tuzamiz', 'Namunani tinglang va ovoz chiqarib takrorlang.'], kstory: ['🎵', 'Isinish: chant', 'Avval birga kuylaymiz — qarsak bilan!'], ktest: ['🎵', 'Isinish: chant', 'Testdan oldin chantni bir kuylab olamiz.'], krev: ['⭐', 'Takror', 'O‘tgan unitlarni eslaymiz.'] }

// Darsdan oldingi ekran: bugungi maqsadlar, isinish/taqdimot va o'qituvchi uchun 45 daqiqalik reja
function KidIntro({ u, kind, guide, teacher, back, onStart }) {
  const [ic, head, tip] = INTRO[kind]
  const g = u.grammar?.[0]
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => stopSpeaking(), [])
  async function playAll(lines) {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    setPlaying(true); await speakDialog(lines.map((t) => ['F', t])); setPlaying(false)
  }
  return (
    <div className="flex flex-col gap-5 max-w-[760px] mx-auto font-kid">
      <div className="flex items-center gap-3">
        <Link to={back} aria-label="Darsdan chiqish" className="w-11 h-11 rounded-full grid place-items-center hover:bg-white"><Icon name="x" /></Link>
        <p className="text-muted font-semibold flex-1">{guide.title}</p>
      </div>
      <section className="rounded-[28px] p-6 flex flex-wrap items-center gap-4" style={{ background: u.color + '26' }}>
        <span className="text-6xl" aria-hidden="true">{u.emoji}</span>
        <div className="flex-1 min-w-[200px]">
          <h1 className="text-3xl font-bold">Bugun biz…</h1>
          <ul className="mt-1 flex flex-col gap-0.5 font-sans">{guide.aims.map((a) => <li key={a}>✅ {a}</li>)}</ul>
        </div>
      </section>
      {kind !== 'krev' && (
        <section className="card p-6 flex flex-col gap-4">
          <h2 className="text-2xl font-bold">{ic} {head}</h2>
          <p className="text-muted font-sans">{tip}</p>
          {kind === 'kids' && <>
            <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">{u.words.map((w) => <li key={w.en}><button onClick={() => speak(w.en)} className="w-full rounded-2xl border-2 border-line bg-white p-3 flex flex-col items-center gap-1 hover:-translate-y-0.5 transition"><span className="text-5xl">{w.pic}</span><strong className="text-lg">{w.en}</strong><span className="text-sm text-muted font-sans">{w.uz}</span></button></li>)}</ul>
            <button onClick={() => playAll(u.words.map((w) => w.en))} className="self-start btn-ghost h-11"><Icon name={playing ? 'x' : 'speaker'} size={18} />{playing ? 'To‘xtatish' : 'Hammasini tinglash'}</button>
          </>}
          {kind === 'ksent' && g && <>
            <p className="text-xl font-bold">{g.t}</p>
            <p className="font-sans text-[15px]">{g.uz}</p>
            <ul className="flex flex-col gap-2">{g.ex.map((e) => <li key={e}><button onClick={() => speak(e)} className="text-left text-xl inline-flex items-center gap-2 hover:text-indigo"><Icon name="speaker" size={18} className="text-muted" />{e}</button></li>)}</ul>
          </>}
          {(kind === 'kstory' || kind === 'ktest') && <>
            <div className="rounded-2xl bg-[#FFF7E8] p-4 flex flex-col gap-1">{u.chant.map((l) => <p key={l} className="text-xl">{l}</p>)}</div>
            <button onClick={() => playAll(u.chant)} className="self-start btn-ghost h-11"><Icon name={playing ? 'x' : 'speaker'} size={18} />{playing ? 'To‘xtatish' : 'Birga kuylash'}</button>
          </>}
        </section>
      )}
      <button autoFocus onClick={onStart} className="kid-btn bg-grass text-white h-16 px-10 text-xl self-center">Mashqni boshlash ▶</button>
      {teacher && (
        <details className="card p-5 font-sans">
          <summary className="cursor-pointer font-bold text-lg">👩‍🏫 O‘qituvchi uchun: sinfda 45 daqiqalik reja</summary>
          <div className="flex flex-col gap-4 mt-4">
            <p className="text-[15px]"><strong>Jihozlar:</strong> {guide.materials.join(' · ')}</p>
            <table className="w-full text-[15px]">
              <thead><tr className="text-left text-muted"><th className="py-1 pr-3 w-16">Vaqt</th><th className="pr-3 w-40">Bosqich</th><th>Faoliyat</th></tr></thead>
              <tbody>{guide.stages.map((s) => (
                <tr key={s.name} className="border-t border-line align-top"><td className="py-2 pr-3 font-semibold whitespace-nowrap">{s.min} daq</td><td className="py-2 pr-3 font-semibold">{s.name}</td><td className="py-2"><ul className="list-disc pl-5">{s.steps.map((x) => <li key={x}>{x}</li>)}</ul></td></tr>
              ))}</tbody>
            </table>
            <div className="grid gap-3 sm:grid-cols-2 text-[15px]">
              <div className="bg-paper rounded-xl p-3"><h3 className="font-bold">Farqlash</h3><ul className="list-disc pl-5">{guide.diff.map((d) => <li key={d}>{d}</li>)}</ul></div>
              <div className="bg-paper rounded-xl p-3"><h3 className="font-bold">Baholash</h3><p>{guide.assess}</p></div>
            </div>
          </div>
        </details>
      )}
    </div>
  )
}
