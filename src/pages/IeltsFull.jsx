import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/ui.jsx'
import { Tabs, QuizBlock, isRight, ExamSetup, useCountdown, useStrictExam, TimerBadge, StrictBadge, ConfirmButton, ViolationNote } from '../components/ExamKit.jsx'
import { LookupProvider, LookupText, MarkedWords } from '../components/WordLookup.jsx'
import Takeaway from '../components/Takeaway.jsx'
import { READING_TEST, LISTENING_TEST } from '../data/ieltsTest1.js'
import { READING_TEST_2 } from '../data/ieltsTest2.js'
import { rawToBand } from '../data/exams.js'
import { speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'

// To'liq IELTS mashq testi: Reading ×2 (3 matn, 40 savol, 60 daqiqa) va Listening (4 qism, 40 savol)
export default function IeltsFull({ save }) {
  const [mode, setMode] = useState('reading')
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-5 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[240px]">
          <h2 className="text-2xl font-bold">To‘liq testlar · Academic</h2>
          <p className="text-muted text-[15px]">Haqiqiy imtihon formatida: 40 savol → band. Natija hisobingizda saqlanadi va o‘qituvchingizga ko‘rinadi.</p>
        </div>
        <Tabs tabs={[['reading', 'Reading 1'], ['reading2', 'Reading 2'], ['listening', 'Listening · 4 qism']]} value={mode} onChange={setMode} />
      </div>
      {mode === 'listening' ? <FullListening save={save} /> : <FullReading key={mode} save={save} test={mode === 'reading2' ? 2 : 1} />}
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
      <p className="text-sm text-muted flex-1 min-w-[220px]">Pastda har bir savol uchun to‘g‘ri javob va izoh ko‘rsatilgan. Band jadvali taxminiy. Savollar tagidagi <strong>Language Takeaway</strong> mashqini ham bajaring.</p>
    </div>
  )
}

function FullReading({ save, test }) {
  const parts = test === 2 ? READING_TEST_2 : READING_TEST
  const [minutes, setMinutes] = useState(60)
  const [strict, setStrict] = useState(false)
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(null)
  const [why, setWhy] = useState('')
  const [part, setPart] = useState(0)
  const [answers, onChange] = useAnswers(parts)
  const t0 = useRef(0)
  const st = starts(parts)

  function finish(auto = '') {
    if (done) return
    const raw = countRight(parts, answers), band = rawToBand(raw, 'reading')
    setDone({ raw, band }); setWhy(auto && auto !== 'time' ? auto : '')
    save({ section: 'reading', label: `Mock Reading — Practice Test ${test}` + (strict ? ' (qat’iy)' : ''), score: raw, maxScore: 40, band,
      details: { test, answers, seconds: Math.round((Date.now() - t0.current) / 1000), deadline: minutes || null, strict, auto: auto || null } })
  }
  const left = useCountdown(minutes * 60, started && !done, () => finish('time'))
  useStrictExam(strict && started && !done, (w) => finish(w))

  if (!started) return (
    <ExamSetup title={`Reading ${test} · 3 matn · 40 savol`} minutes={minutes} setMinutes={setMinutes} choices={[20, 40, 60, 80]} strict={strict} setStrict={setStrict}
      onStart={() => { t0.current = Date.now(); setStarted(true) }} startLabel="Testni boshlash">
      <ul className="list-disc pl-5 text-[15px] text-muted flex flex-col gap-1">
        <li>Haqiqiy imtihonda 60 daqiqa beriladi. Deadline’ni o‘chirib, vaqtsiz mashq ham qilishingiz mumkin.</li>
        <li>Notanish so‘zni bosing — tarjimasi chiqadi va so‘z qizil bilan belgilanadi. Test oxirida ularni lug‘atingizga yozib olasiz.</li>
        <li>Bo‘sh joyga so‘zni matndagidek yozing (katta-kichik harf ahamiyatsiz).</li>
      </ul>
    </ExamSetup>
  )

  const P = parts[part]
  const filled = countFilled(answers)
  return (
    <LookupProvider reveal={!strict || !!done}>
      <div className="flex flex-col gap-4">
        {done && <><ViolationNote why={why} /><Result raw={done.raw} band={done.band} skill="Reading" /><MarkedWords /></>}
        <div className="flex flex-wrap items-center gap-3 sticky top-[68px] z-20 bg-paper py-2">
          <Tabs tabs={parts.map((p, k) => [k, `Passage ${k + 1}`])} value={part} onChange={setPart} />
          <span className="text-sm text-muted">Javob berildi: {filled}/40</span>
          {strict && !done && <StrictBadge />}
          <div className="flex-1" />
          {!done && minutes > 0 && <TimerBadge left={left} total={minutes * 60} />}
          {!done && <ConfirmButton onConfirm={() => finish('')} confirmText={filled < 40 ? `${40 - filled} ta javobsiz. Yakunlash?` : 'Yakunlash — yana bosing'}>Yakunlash</ConfirmButton>}
        </div>
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          <article className="card p-6 sm:p-8 flex-1 min-w-0 lg:sticky lg:top-[130px] lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto">
            <p className="eyebrow mb-1">Reading Passage {part + 1}{!done ? (strict ? ' · notanish so‘zni bosib belgilang' : ' · notanish so‘zni bosing') : ''}</p>
            <h3 className="text-3xl font-bold mb-4">{P.title}</h3>
            {P.paragraphs.map(([k, t]) => <p key={k} className="leading-relaxed mb-4"><strong className="mr-2 text-teal">{k}</strong><LookupText text={t} /></p>)}
          </article>
          <div className="lg:w-[480px] w-full flex flex-col gap-3">
            <p className="font-semibold">{P.intro}</p>
            <p className="text-[13px] text-muted">{P.questions.some((q) => q.type === 'ynng') ? 'YES — muallif fikriga mos · NO — muallif fikriga zid · NOT GIVEN — muallif bu haqda fikr bildirmagan' : 'TRUE — matnga mos · FALSE — matnga zid · NOT GIVEN — matnda ma’lumot yo‘q'}</p>
            <QuizBlock questions={P.questions} passage={P.paragraphs} startAt={st[part]} value={answers[part]} onChange={onChange(part)} checked={!!done} hideSubmit />
            {done && parts.map((p, k) => <div key={k} hidden={k !== part}><Takeaway title={p.title} questions={p.questions} lines={p.paragraphs} startAt={st[k]} /></div>)}
            {part < 2 && <button className="btn-ghost self-end" onClick={() => { setPart(part + 1); window.scrollTo(0, 0) }}>Keyingi matn <Icon name="arrow" size={18} /></button>}
          </div>
        </div>
      </div>
    </LookupProvider>
  )
}

function FullListening({ save }) {
  const [minutes, setMinutes] = useState(0)
  const [strict, setStrict] = useState(false)
  const [started, setStarted] = useState(false)
  const [why, setWhy] = useState('')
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
  function finish(auto = '') {
    if (done) return
    stopSpeaking(); setPlaying(null)
    const raw = countRight(LISTENING_TEST, answers), band = rawToBand(raw, 'listening')
    setDone({ raw, band }); setWhy(auto && auto !== 'time' ? auto : '')
    save({ section: 'listening', label: 'Mock Listening — Practice Test 1' + (strict ? ' (qat’iy)' : ''), score: raw, maxScore: 40, band, details: { test: 1, answers, plays, deadline: minutes || null, strict, auto: auto || null } })
  }
  const left = useCountdown(minutes * 60, started && !done, () => finish('time'))
  useStrictExam(strict && started && !done, (w) => finish(w))
  if (!started) return (
    <ExamSetup title="Listening · 4 qism · 40 savol" minutes={minutes} setMinutes={setMinutes} choices={[30, 40, 60]} strict={strict} setStrict={setStrict} onStart={() => setStarted(true)} startLabel="Testni boshlash">
      <ul className="list-disc pl-5 text-[15px] text-muted flex flex-col gap-1">
        <li>Haqiqiy imtihonda audio bir marta eshittiriladi, javoblar uchun ~30 daqiqa + 10 daqiqa ko‘chirish vaqti.</li>
        <li>Har bir qismda avval savollarni o‘qing, keyin audioni yoqing.</li>
      </ul>
    </ExamSetup>
  )
  const filled = countFilled(answers)
  const S = LISTENING_TEST[part]
  return (
    <div className="flex flex-col gap-4">
      {done && <><ViolationNote why={why} /><Result raw={done.raw} band={done.band} skill="Listening" /></>}
      <div className="flex flex-wrap items-center gap-3 sticky top-[68px] z-20 bg-paper py-2">
        <Tabs tabs={LISTENING_TEST.map((s, k) => [k, `Part ${k + 1}`])} value={part} onChange={(k) => { stopSpeaking(); setPlaying(null); setPart(k) }} />
        <span className="text-sm text-muted">Javob berildi: {filled}/40</span>
        {strict && !done && <StrictBadge />}
        <div className="flex-1" />
        {!done && minutes > 0 && <TimerBadge left={left} total={minutes * 60} />}
        {!done && <ConfirmButton onConfirm={() => finish('')} confirmText={filled < 40 ? `${40 - filled} ta javobsiz. Yakunlash?` : 'Yakunlash — yana bosing'}>Yakunlash</ConfirmButton>}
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
      <QuizBlock questions={S.questions} passage={S.script} startAt={st[part]} value={answers[part]} onChange={onChange(part)} checked={!!done} hideSubmit />
      {done && LISTENING_TEST.map((s, k) => <div key={k} hidden={k !== part}><Takeaway title={s.title} questions={s.questions} lines={s.script} startAt={st[k]} audio /></div>)}
      {done && (
        <details className="card p-5"><summary className="font-semibold cursor-pointer">Audio matni (transcript)</summary>
          <div className="flex flex-col gap-1.5 mt-3 text-[15px]">{S.script.map(([w, l], i) => <p key={i}><strong className="text-teal mr-2">{S.names[w]}:</strong>{l}</p>)}</div>
        </details>
      )}
      {part < 3 && <button className="btn-ghost self-end" onClick={() => { stopSpeaking(); setPlaying(null); setPart(part + 1) }}>Keyingi qism <Icon name="arrow" size={18} /></button>}
    </div>
  )
}
