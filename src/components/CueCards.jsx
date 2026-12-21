import { useEffect, useRef, useState } from 'react'
import { Icon, speak, shuffle } from './ui.jsx'
import { fmtTime } from './ExamKit.jsx'
import { CUE_CARDS } from '../data/cueCards.js'

// Speaking Part 2: kartani tanlash, 1 daqiqa tayyorgarlik, 2 daqiqa nutq va o'z ovozini qayta eshitish.
// Yozuv faqat shu sahifada, brauzer xotirasida turadi: serverga yuborilmaydi.
const ALL = 'Hammasi'
const GROUPS = [ALL, ...new Set(CUE_CARDS.map((c) => c[0]))]
const CHECK = ['Hamma bandga javob berdim', 'Kamida 1,5 daqiqa gapirdim', 'Zamonlarni to‘g‘ri ishlatdim', 'Kartadagi iboralardan birini ishlatdim']

export default function CueCards() {
  const [group, setGroup] = useState(ALL)
  const [card, setCard] = useState(() => shuffle(CUE_CARDS)[0])
  const [phase, setPhase] = useState('idle') // idle | prep | talk | done
  const [left, setLeft] = useState(60)
  const [notes, setNotes] = useState('')
  const [audio, setAudio] = useState(null)
  const [mic, setMic] = useState('')
  const [ticks, setTicks] = useState([])
  const rec = useRef(null), stream = useRef(null), run = useRef(0)
  const [, title, points, part3, phrases] = card
  const inGroup = (g) => CUE_CARDS.filter((c) => (g === ALL || c[0] === g) && c !== card)

  const release = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }
  // run raqami o'zgarsa, eski mashqning kechikkan ruxsati yoki yozuvi hisobga olinmaydi
  function halt() { run.current++; if (rec.current?.state === 'recording') rec.current.stop(); rec.current = null; release() }
  useEffect(() => halt, []) // eslint-disable-line
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio) }, [audio])

  function reset(next = card) { halt(); setCard(next); setPhase('idle'); setLeft(60); setNotes(''); setAudio(null); setMic(''); setTicks([]) }
  function pickGroup(g) { setGroup(g); if (g !== ALL && card[0] !== g) reset(shuffle(inGroup(g))[0]) }
  async function start() {
    reset(); setPhase('prep')
    const id = run.current
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (id !== run.current) { s.getTracks().forEach((t) => t.stop()); return }
      stream.current = s; setMic('on')
    } catch (e) { if (id === run.current) setMic('off') }
  }
  function talk() {
    setPhase('talk'); setLeft(120)
    if (!stream.current || typeof MediaRecorder === 'undefined') { release(); setMic('off'); return }
    const id = run.current, chunks = []
    const r = new MediaRecorder(stream.current)
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    r.onstop = () => { if (id === run.current && chunks.length) setAudio(URL.createObjectURL(new Blob(chunks, { type: r.mimeType }))) }
    rec.current = r; r.start()
  }
  function finish() { setPhase('done'); if (rec.current?.state === 'recording') rec.current.stop(); release() }
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'talk') return
    if (left <= 0) { if (phase === 'prep') talk(); else finish(); return }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, left]) // eslint-disable-line

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2 items-center">
        {GROUPS.map((g) => <button key={g} aria-pressed={group === g} onClick={() => pickGroup(g)} className={`h-11 px-4 rounded-xl font-semibold border ${group === g ? 'bg-ink text-white border-ink' : 'bg-white text-muted border-line'}`}>{g}</button>)}
        <button className="btn-ghost h-11 sm:ml-auto" onClick={() => reset(shuffle(inGroup(group))[0])}><Icon name="refresh" size={18} />Boshqa karta</button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
        <section className="card p-6 sm:p-8 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold" lang="en">{title}</h2>
            <button onClick={() => speak(title)} className="w-11 h-11 shrink-0 rounded-full grid place-items-center bg-[#E6F6F3] text-teal" aria-label="Savolni tinglash"><Icon name="speaker" /></button>
          </div>
          <div lang="en"><p className="font-semibold mb-1">You should say:</p><ul className="list-disc pl-6 flex flex-col gap-1 text-[17px]">{points.map((p) => <li key={p}>{p}</li>)}</ul></div>
          <div className="flex flex-wrap gap-2" lang="en">{phrases.map((p) => <button key={p} onClick={() => speak(p)} className="chip h-10 bg-[#E6F6F3] text-teal"><Icon name="speaker" size={14} />{p}</button>)}</div>
        </section>

        <section className="card p-6 flex flex-col gap-4" aria-label="Mashq">
          {phase === 'idle' && <>
            <p className="text-muted">1 daqiqa tayyorlanasiz, keyin 2 daqiqagacha gapirasiz. Mikrofonga ruxsat bersangiz, javobingizni qayta eshitasiz. Yozuv saqlanmaydi va hech kimga yuborilmaydi.</p>
            <button className="btn-dark self-start" onClick={start}><Icon name="clock" />Boshlash</button>
          </>}
          {(phase === 'prep' || phase === 'talk') && <>
            <div className="flex items-baseline justify-between gap-3"><span className="font-semibold text-lg" role="status">{phase === 'prep' ? 'Tayyorgarlik' : 'Gapiring'}</span><span className="font-display text-5xl font-bold tabular-nums" role="timer">{fmtTime(left)}</span></div>
            {phase === 'prep' && <label className="flex flex-col gap-1.5 font-semibold text-sm">Qoralama<textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-2xl border border-line p-3 text-[16px] font-normal" placeholder="Faqat kalit so‘zlar" /></label>}
            {phase === 'talk' && notes && <p className="whitespace-pre-wrap rounded-2xl bg-paper p-3">{notes}</p>}
            {phase === 'talk' && mic === 'on' && <p className="flex items-center gap-2 text-red-700 font-semibold"><span className="w-2.5 h-2.5 rounded-full bg-red-600" />Yozilmoqda</p>}
            <button className="btn-dark self-start" onClick={phase === 'prep' ? talk : finish}>{phase === 'prep' ? <><Icon name="mic" />Gapirishni boshlash</> : <><Icon name="check" />Tugatdim</>}</button>
          </>}
          {phase === 'done' && <>
            <h3 className="text-xl font-bold">O‘zingizni tekshiring</h3>
            {audio && <audio controls src={audio} className="w-full" aria-label="Sizning javobingiz" />}
            {CHECK.map((c, i) => <label key={c} className="flex items-center gap-3 min-h-[36px]"><input type="checkbox" className="w-5 h-5 shrink-0 accent-[#0F766E]" checked={ticks.includes(i)} onChange={() => setTicks((t) => (t.includes(i) ? t.filter((y) => y !== i) : [...t, i]))} />{c}</label>)}
            <button className="btn-dark self-start" onClick={start}><Icon name="refresh" />Shu kartani qaytadan</button>
          </>}
          {mic === 'off' && <p className="text-sm text-muted">Mikrofon yoqilmagan. Mashqni davom ettiravering, faqat yozuv bo‘lmaydi.</p>}
        </section>
      </div>
      {phase === 'done' && (
        <section className="card p-6 flex flex-col gap-3">
          <h3 className="text-xl font-bold">Shu mavzuda Part 3 savollari</h3>
          {part3.map((q) => <button key={q} onClick={() => speak(q)} className="text-left flex gap-2 min-h-[36px] hover:text-teal" lang="en"><Icon name="speaker" size={16} className="mt-1 shrink-0" />{q}</button>)}
        </section>
      )}
    </div>
  )
}
