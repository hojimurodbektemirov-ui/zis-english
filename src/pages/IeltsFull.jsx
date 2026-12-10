import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/ui.jsx'
import { Tabs, QuizBlock, isRight } from '../components/ExamKit.jsx'
import { READING_TEST, LISTENING_TEST } from '../data/ieltsTest1.js'
import { rawToBand } from '../data/exams.js'
import { speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'

// To'liq IELTS mashq testi: Reading (3 matn, 40 savol, 60 daqiqa) va Listening (4 qism, 40 savol)
export default function IeltsFull({ save }) {
  const [mode, setMode] = useState('reading')
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-5 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[240px]">
          <h2 className="text-2xl font-bold">Practice Test 1 · Academic</h2>
          <p className="text-muted text-[15px]">Haqiqiy imtihon formatida: 40 savol → band. Natija hisobingizda saqlanadi va o‘qituvchingizga ko‘rinadi.</p>
        </div>
        <Tabs tabs={[['reading', 'Reading · 60 daq'], ['listening', 'Listening · 4 qism']]} value={mode} onChange={setMode} />
      </div>
      {mode === 'reading' ? <FullReading key="r" save={save} /> : <FullListening key="l" save={save} />}
    </div>
  )
}

const countRight = (parts, answers) => parts.reduce((n, p, k) => n + p.questions.filter((q, i) => isRight(q, answers[k][i])).length, 0)
const countFilled = (answers) => answers.reduce((n, a) => n + Object.values(a).filter((v) => v !== undefined && v !== '').length, 0)
const starts = (parts) => parts.map((_, k) => parts.slice(0, k).reduce((n, p) => n + p.questions.length, 0) + 1)

function useAnswers(parts) {
  const [answers, setAnswers] = useState(() => parts.map(() => ({})))
  const onChange = (k) => (i, v) => setAnswers((a) => a.map((x, j) => (j === k ? { ...x, [i]: v } : x)))
  return [answers, onChange]
}

function Result({ raw, band, skill }) {
  return (
    <div className="card p-6 flex flex-wrap items-center gap-6 bg-[#E6F6F3] border-0 pop">
      <div><p className="eyebrow">{skill} natijasi</p><p className="font-display text-5xl font-bold">Band {band}</p></div>
      <p className="text-lg"><strong>{raw}</strong> / 40 to‘g‘ri</p>
      <p className="text-sm text-muted flex-1 min-w-[220px]">Pastda har bir savol uchun to‘g‘ri javob va izoh ko‘rsatilgan. Band jadvali taxminiy.</p>
    </div>
  )
}

function FullReading({ save }) {
  const LIMIT = 60 * 60
  const [part, setPart] = useState(0)
  const [answers, onChange] = useAnswers(READING_TEST)
  const [started, setStarted] = useState(null)
  const [left, setLeft] = useState(LIMIT)
  const [done, setDone] = useState(null)
  const st = starts(READING_TEST)
  const finishRef = useRef(null)

  function finish(auto = false) {
    if (done) return
    const filled = countFilled(answers)
    if (!auto && filled < 40 && !confirm(`${40 - filled} ta savol javobsiz. Testni yakunlaysizmi?`)) return
    const raw = countRight(READING_TEST, answers), band = rawToBand(raw, 'reading')
    setDone({ raw, band })
    save({ section: 'reading', label: 'Mock Reading — Practice Test 1', score: raw, maxScore: 40, band, details: { test: 1, answers, seconds: LIMIT - left, auto } })
  }
  finishRef.current = finish
  useEffect(() => {
    if (!started || done) return
    const t = setInterval(() => {
      const l = LIMIT - Math.round((Date.now() - started) / 1000)
      setLeft(Math.max(0, l))
      if (l <= 0) { clearInterval(t); finishRef.current(true) }
    }, 1000)
    return () => clearInterval(t)
  }, [started, done]) // eslint-disable-line

  if (!started) return (
    <div className="card p-8 flex flex-col gap-4 max-w-2xl">
      <h3 className="text-2xl font-bold">Reading · 3 matn · 40 savol · 60 daqiqa</h3>
      <ul className="list-disc pl-5 text-[15px] text-muted flex flex-col gap-1">
        <li>Matnlar orasida erkin o‘tishingiz mumkin. Vaqt tugasa, test avtomatik yakunlanadi.</li>
        <li>Bo‘sh joyga so‘zni matndagidek yozing (katta-kichik harf ahamiyatsiz).</li>
        <li>Har bir matnga ~20 daqiqa ajrating.</li>
      </ul>
      <button className="btn-dark self-start" onClick={() => setStarted(Date.now())}><Icon name="clock" />Testni boshlash</button>
    </div>
  )

  const P = READING_TEST[part]
  return (
    <div className="flex flex-col gap-4">
      {done && <Result raw={done.raw} band={done.band} skill="Reading" />}
      <div className="flex flex-wrap items-center gap-3 sticky top-[68px] z-20 bg-paper py-2">
        <Tabs tabs={READING_TEST.map((p, k) => [k, `Passage ${k + 1}`])} value={part} onChange={setPart} />
        <span className="text-sm text-muted">Javob berildi: {countFilled(answers)}/40</span>
        <div className="flex-1" />
        {!done && <span className={`font-display text-2xl font-bold ${left < 300 ? 'text-red-700' : ''}`} aria-live="off">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
        {!done && <button className="btn-dark" onClick={() => finish(false)}>Yakunlash</button>}
      </div>
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <article className="card p-6 sm:p-8 flex-1 min-w-0 lg:sticky lg:top-[130px] lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto">
          <p className="eyebrow mb-1">Reading Passage {part + 1}</p>
          <h3 className="text-3xl font-bold mb-4">{P.title}</h3>
          {P.paragraphs.map(([k, t]) => <p key={k} className="leading-relaxed mb-4"><strong className="mr-2 text-teal">{k}</strong>{t}</p>)}
        </article>
        <div className="lg:w-[480px] w-full flex flex-col gap-3">
          <p className="font-semibold">{P.intro}</p>
          <p className="text-[13px] text-muted">TRUE — matnga mos · FALSE — matnga zid · NOT GIVEN — matnda ma’lumot yo‘q</p>
          <QuizBlock questions={P.questions} startAt={st[part]} value={answers[part]} onChange={onChange(part)} checked={!!done} hideSubmit />
          {part < 2 && <button className="btn-ghost self-end" onClick={() => { setPart(part + 1); window.scrollTo(0, 0) }}>Keyingi matn <Icon name="arrow" size={18} /></button>}
        </div>
      </div>
    </div>
  )
}

function FullListening({ save }) {
  const [part, setPart] = useState(0)
  const [answers, onChange] = useAnswers(LISTENING_TEST)
  const [playing, setPlaying] = useState(null)
  const [plays, setPlays] = useState([0, 0, 0, 0])
  const [done, setDone] = useState(null)
  const st = starts(LISTENING_TEST)
  useEffect(() => () => stopSpeaking(), [])

  function play(k) {
    if (playing === k) { stopSpeaking(); setPlaying(null); return }
    setPlaying(k); setPlays((p) => p.map((n, j) => (j === k ? n + 1 : n)))
    speakDialog(LISTENING_TEST[k].script, { onEnd: () => setPlaying(null) })
  }
  function finish() {
    const filled = countFilled(answers)
    if (filled < 40 && !confirm(`${40 - filled} ta savol javobsiz. Testni yakunlaysizmi?`)) return
    stopSpeaking(); setPlaying(null)
    const raw = countRight(LISTENING_TEST, answers), band = rawToBand(raw, 'listening')
    setDone({ raw, band })
    save({ section: 'listening', label: 'Mock Listening — Practice Test 1', score: raw, maxScore: 40, band, details: { test: 1, answers, plays } })
  }
  const S = LISTENING_TEST[part]
  return (
    <div className="flex flex-col gap-4">
      {done && <Result raw={done.raw} band={done.band} skill="Listening" />}
      <div className="flex flex-wrap items-center gap-3">
        <Tabs tabs={LISTENING_TEST.map((s, k) => [k, `Part ${k + 1}`])} value={part} onChange={(k) => { stopSpeaking(); setPlaying(null); setPart(k) }} />
        <span className="text-sm text-muted">Javob berildi: {countFilled(answers)}/40</span>
        <div className="flex-1" />
        {!done && <button className="btn-dark" onClick={finish}>Yakunlash</button>}
      </div>
      <div className="card p-6 flex flex-wrap items-center gap-5">
        <button onClick={() => play(part)} disabled={!ttsSupported()} className="w-20 h-20 rounded-full bg-teal text-white grid place-items-center shadow-chunk disabled:opacity-40" aria-label={playing === part ? 'To‘xtatish' : 'Audioni eshitish'}>
          <Icon name={playing === part ? 'x' : 'speaker'} size={36} />
        </button>
        <div className="flex-1 min-w-[220px]">
          <h3 className="text-2xl font-bold">{S.title}</h3>
          <p className="text-muted text-[15px]">{S.intro} Avval savollarni o‘qing. Haqiqiy imtihonda audio faqat bir marta eshittiriladi{plays[part] ? ` — siz ${plays[part]} marta eshitdingiz` : ''}.</p>
        </div>
      </div>
      <QuizBlock questions={S.questions} startAt={st[part]} value={answers[part]} onChange={onChange(part)} checked={!!done} hideSubmit />
      {done && (
        <details className="card p-5"><summary className="font-semibold cursor-pointer">Audio matni (transcript)</summary>
          <div className="flex flex-col gap-1.5 mt-3 text-[15px]">{S.script.map(([w, l], i) => <p key={i}><strong className="text-teal mr-2">{S.names[w]}:</strong>{l}</p>)}</div>
        </details>
      )}
      {part < 3 && <button className="btn-ghost self-end" onClick={() => { stopSpeaking(); setPlaying(null); setPart(part + 1) }}>Keyingi qism <Icon name="arrow" size={18} /></button>}
    </div>
  )
}
