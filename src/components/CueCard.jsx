import { useEffect, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import { Icon, Bar, speak } from './ui.jsx'
import { api, MODE } from '../lib/api.js'
import { reviewSpeaking } from '../lib/localAi.js'
import { CUE_CARDS } from '../data/ieltsCueCards.js'
import { FillerText } from './IeltsLab.jsx'

const PREP = 60, TALK = 120
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// IELTS Speaking Part 2 trenajyori: karta → 1 daqiqa tayyorgarlik → 2 daqiqa nutq (yozib olinadi) → band va tahlil
export default function CueCard({ onSaved }) {
  const { award } = useApp()
  const [card, setCard] = useState(CUE_CARDS[0])
  const [phase, setPhase] = useState('idle') // idle | prep | talk | busy | result
  const [left, setLeft] = useState(0)
  const [notes, setNotes] = useState('')
  const [finalText, setFinalText] = useState('')
  const [interim, setInterim] = useState('')
  const [typed, setTyped] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const timer = useRef(null), rec = useRef(null), media = useRef(null), chunks = useRef([]), t0 = useRef(0)
  const talking = useRef(false), confs = useRef([]), textRef = useRef('')
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

  useEffect(() => () => cleanup(), [])
  useEffect(() => { if (audioUrl) return () => URL.revokeObjectURL(audioUrl) }, [audioUrl])

  function cleanup() {
    clearInterval(timer.current); talking.current = false
    try { rec.current?.stop() } catch { /* allaqachon to'xtagan */ }
    if (media.current && media.current.state !== 'inactive') media.current.stop()
  }
  function countdown(sec, onEnd) {
    clearInterval(timer.current); setLeft(sec)
    const end = Date.now() + sec * 1000
    timer.current = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(l)
      if (l === 0) { clearInterval(timer.current); onEnd() }
    }, 250)
  }
  function pick(c) { cleanup(); setCard(c); setPhase('idle'); setRes(null); setNotes(''); setFinalText(''); setInterim(''); setTyped(''); setAudioUrl(''); setErr('') }
  function random() { const rest = CUE_CARDS.filter((c) => c.id !== card.id); pick(rest[Math.floor(Math.random() * rest.length)]) }

  function startPrep() {
    pick(card); setPhase('prep')
    speak('You have one minute to prepare.')
    countdown(PREP, startTalk)
  }
  async function startTalk() {
    clearInterval(timer.current)
    setPhase('talk'); textRef.current = ''; confs.current = []; setFinalText(''); setInterim('')
    speak('Please start speaking now.')
    t0.current = Date.now(); talking.current = true
    // Ovozni yozib olish (qayta eshitish uchun) — ruxsat bo'lmasa ham davom etamiz
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream); chunks.current = []
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); if (chunks.current.length) setAudioUrl(URL.createObjectURL(new Blob(chunks.current, { type: mr.mimeType || 'audio/webm' }))) }
      mr.start(); media.current = mr
    } catch { setErr(SR ? 'Mikrofon yozuvi ishlamadi — nutq faqat matn sifatida tahlil qilinadi.' : '') }
    if (SR) listen()
    // Nutqni tanimaydigan brauzerda vaqt tugagach matnni yozib, “Tugatish”ni o'zi bosadi
    countdown(TALK, SR ? finish : () => { talking.current = false; if (media.current?.state === 'recording') media.current.stop() })
  }
  function listen() {
    const r = new SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true
    r.onresult = (e) => {
      let tmp = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const x = e.results[i]
        if (x.isFinal) { textRef.current += ' ' + x[0].transcript; if (x[0].confidence) confs.current.push(x[0].confidence) } else tmp += x[0].transcript
      }
      setFinalText(textRef.current.trim()); setInterim(tmp)
    }
    r.onerror = (e) => { if (e.error === 'not-allowed') { setErr('Mikrofonga ruxsat bering (brauzer manzil satridagi belgi).'); talking.current = false } }
    // Chrome jimlikdan keyin tinglashni to'xtatadi — nutq davom etsa qayta yoqamiz
    r.onend = () => { if (talking.current) { try { r.start() } catch { /* qayta ishga tushmadi */ } } }
    rec.current = r; r.start()
  }

  async function finish() {
    const seconds = Math.min(TALK, (Date.now() - t0.current) / 1000)
    cleanup(); setPhase('busy'); setInterim('')
    const transcript = (SR ? textRef.current : typed).trim()
    if (transcript.split(/\s+/).filter(Boolean).length < 15) {
      setErr('Nutq juda qisqa yoki eshitilmadi. Mikrofonni tekshirib, qaytadan urinib ko‘ring.'); setPhase('idle'); return
    }
    const conf = confs.current.length ? confs.current.reduce((a, b) => a + b, 0) / confs.current.length : SR ? 0.8 : 0.7
    const offline = reviewSpeaking(transcript, SR ? seconds : TALK, card, conf, { typed: !SR })
    let r = offline
    try {
      const ai = await api.aiReview('speaking', { mode: 'cue', text: transcript, prompt: card.title + '\nYou should say: ' + card.points.join('; '), seconds: Math.round(seconds), result: offline })
      if (ai && ai.overall != null && ai.criteria) r = { ...offline, ...ai, stats: offline.stats, improved: ai.improved || offline.improved, followups: ai.followups?.length ? ai.followups : offline.followups }
    } catch { /* oflayn natija qoladi */ }
    setRes(r); setPhase('result')
    try {
      await onSaved?.({ section: 'speaking', label: 'Cue Card — ' + card.title.slice(0, 160), band: r.overall,
        details: { mode: 'cue', card: card.id, transcript: transcript.slice(0, 4000), criteria: r.criteria, seconds: Math.round(seconds), words: r.stats.words, source: r.source } })
      await award({ activity: 'ai', accuracy: Math.min(1, r.overall / 9 + 0.2), ref: 'ai-cue-' + card.id + '-' + new Date().toISOString().slice(0, 10), topic: 'Speaking' })
    } catch { /* saqlash xatosi SaveStatus'da ko'rinadi */ }
  }

  // Karta tugmasi: mavzu nomi, bir mavzuda bir nechta karta bo'lsa — raqam bilan
  const chip = (c) => { const same = CUE_CARDS.filter((x) => x.topic === c.topic); return same.length > 1 ? `${c.topic} ${same.indexOf(c) + 1}` : c.topic }
  const locked = phase === 'prep' || phase === 'talk' || phase === 'busy'
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {CUE_CARDS.map((c) => <button key={c.id} onClick={() => pick(c)} disabled={locked} title={c.title} aria-pressed={c.id === card.id} className={`chip h-9 ${c.id === card.id ? 'bg-ink text-white' : 'bg-paper'}`}>{chip(c)}</button>)}
        <button onClick={random} disabled={locked} className="chip h-9 bg-paper"><Icon name="refresh" size={14} />Tasodifiy</button>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="flex-1 min-w-0 w-full card p-6 sm:p-8 flex flex-col gap-4">
          <p className="eyebrow">Cue card · {PREP / 60} daqiqa tayyorgarlik, {TALK / 60} daqiqa nutq</p>
          <h2 className="text-2xl sm:text-3xl font-bold leading-snug">{card.title}</h2>
          <div><p className="font-semibold">You should say:</p>
            <ul className="list-disc pl-6 flex flex-col gap-1 mt-1">{card.points.map((p) => <li key={p}>{p}</li>)}</ul></div>

          {phase === 'idle' && (
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn-dark" onClick={startPrep}><Icon name="clock" />Boshlash</button>
              <button className="btn-ghost" onClick={() => speak(card.title)}><Icon name="speaker" />Savolni eshitish</button>
              {!SR && <p className="text-sm text-amber-900 bg-amber-50 rounded-xl px-3 py-2 w-full">Brauzeringiz nutqni matnga aylantirmaydi (Chrome yoki Edge’da ishlaydi). Gapirib bo‘lgach, aytganingizni qisqacha yozib kiritasiz.</p>}
            </div>
          )}

          {phase === 'prep' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-display text-5xl font-bold" aria-live="polite">{mmss(left)}</span>
                <span className="font-semibold text-muted">Tayyorlaning — faqat kalit so‘zlarni yozing</span>
                <button className="btn-ghost ml-auto" onClick={startTalk}>Tayyorman</button>
              </div>
              <Bar pct={(left / PREP) * 100} h={6} color="#0F766E" />
              <label htmlFor="cue-notes" className="sr-only">Qoralama</label>
              <textarea id="cue-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="w-full rounded-2xl border border-line p-3 text-[15px] outline-none focus:border-indigo" placeholder="Chimgan · cousin’s photos · hiking, chairlift · fresh air, no phones…" />
              <div className="flex flex-wrap gap-2">{card.phrases.map((p) => <span key={p} className="chip bg-[#E6F6F3] text-[#0F766E]">{p}</span>)}</div>
            </div>
          )}

          {phase === 'talk' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <span className="w-14 h-14 rounded-full bg-red-700 text-white grid place-items-center animate-pulse motion-reduce:animate-none"><Icon name="mic" size={26} /></span>
                <span className="font-display text-5xl font-bold" aria-live="polite">{mmss(left)}</span>
                <span className="font-semibold text-muted">Gapiring…</span>
                <button className="btn-indigo ml-auto" onClick={finish}><Icon name="check" />Tugatish</button>
              </div>
              <Bar pct={((TALK - left) / TALK) * 100} h={6} color="#B91C1C" />
              {notes && <p className="text-sm text-muted">Qoralama: {notes}</p>}
              {SR ? (
                <p className="text-[15px] leading-relaxed min-h-[3rem] rounded-2xl bg-paper p-3">{finalText} <span className="text-muted">{interim}</span>{!finalText && !interim && <span className="text-muted">Nutqingiz shu yerda matn bo‘lib chiqadi…</span>}</p>
              ) : (
                <>
                  <label htmlFor="cue-typed" className="text-sm font-semibold">Aytganlaringizni yozing (gapirib bo‘lgach)</label>
                  <textarea id="cue-typed" value={typed} onChange={(e) => setTyped(e.target.value)} rows={6} className="w-full rounded-2xl border border-line p-3 text-[15px] outline-none focus:border-indigo" />
                </>
              )}
            </div>
          )}

          {phase === 'busy' && <p role="status" className="font-semibold text-muted">Tahlil qilinmoqda…</p>}
          {err && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">{err}</p>}

          {phase === 'result' && res && (
            <div className="flex flex-col gap-4 border-t border-line pt-4">
              {audioUrl && <div className="flex flex-col gap-1"><p className="text-sm font-semibold">Yozuvingiz</p><audio controls src={audioUrl} className="w-full" /></div>}
              <details className="rounded-2xl bg-paper p-3"><summary className="cursor-pointer font-semibold text-sm">Nutqingiz matni ({res.stats.words} so‘z)</summary><p className="text-[15px] leading-relaxed mt-2"><FillerText text={(SR ? textRef.current : typed).trim()} /></p>{res.stats.fillers > 0 && <p className="text-[13px] text-muted mt-2">Sariq — to‘ldiruvchi so‘zlar ({res.stats.fillers} ta). Ularning o‘rniga qisqa pauza qiling.</p>}</details>
              {res.improved && (
                <div className="rounded-2xl border border-[#0F766E]/30 bg-[#E6F6F3] p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2"><p className="font-bold flex-1">{res.source === 'offline' ? 'Namuna javob (Band 7+)' : 'Yaxshilangan javobingiz'}</p><button onClick={() => speak(res.improved)} className="btn-ghost h-9 px-3"><Icon name="speaker" size={16} />Eshitish</button></div>
                  <p className="text-[15px] leading-relaxed">{res.improved}</p>
                </div>
              )}
              <div className="flex flex-col gap-2">
                <p className="font-bold">Part 3 — davom savollari</p>
                {res.followups.map((q) => <button key={q} onClick={() => speak(q)} className="text-left flex gap-2 text-[15px] hover:text-teal"><Icon name="speaker" size={16} className="mt-0.5 shrink-0" />{q}</button>)}
                <p className="text-sm text-muted">Har biriga 3–4 gap: fikr → sabab → misol → umumlashtirish.</p>
              </div>
              <button className="btn-dark self-start" onClick={() => pick(card)}><Icon name="refresh" />Qaytadan gapirish</button>
            </div>
          )}
        </div>

        <div className="lg:w-[360px] w-full card p-6 flex flex-col gap-4">
          {!res ? (
            <>
              <h2 className="font-bold text-lg">Nimalar baholanadi</h2>
              {['Fluency & Coherence — ravonlik, mantiq', 'Lexical Resource — so‘z boyligi', 'Grammatical Range & Accuracy', 'Pronunciation — talaffuz'].map((x) => <p key={x} className="text-[15px] text-muted">{x}</p>)}
              <p className="text-[13px] text-muted">Natijada: taxminiy band, kuchli tomonlar, xatolar, tavsiyalar, yaxshilangan javob va Part 3 savollari. {MODE === 'supabase' ? 'Baholovchi: sun’iy intellekt (server), kuniga 3 ta XP bilan.' : 'Demo rejimda oflayn baholovchi ishlaydi.'}</p>
            </>
          ) : (
            <>
              <div className="flex justify-between items-baseline"><h2 className="font-bold text-lg">Taxminiy band</h2><span className="font-display text-5xl font-bold">{res.overall}</span></div>
              {res.criteria.map((c) => <div key={c.name} className="flex flex-col gap-1"><div className="flex justify-between text-sm"><span>{c.name}</span><strong>{c.score}</strong></div><Bar pct={(c.score / 9) * 100} h={6} color="#0F766E" /></div>)}
              <p className="text-[13px] text-muted">{res.stats.wpm != null && `${res.stats.wpm} so‘z/daqiqa · ${res.stats.seconds} soniya · `}{res.stats.words} so‘z{res.stats.fillers != null && ` · to‘ldiruvchi so‘zlar: ${res.stats.fillers}`}</p>
              {res.strengths?.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">KUCHLI TOMONLAR</p>{res.strengths.map((t, i) => <p key={i} className="text-sm">✓ {t}</p>)}</div>}
              {res.mistakes?.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">XATOLAR</p>{res.mistakes.map((m, i) => <p key={i} className="text-sm"><s className="text-red-700">{m.bad}</s> → <strong className="text-green-700">{m.good}</strong> — {m.why}</p>)}</div>}
              {res.tips?.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2"><p className="text-[13px] font-bold text-muted">BANDNI OSHIRISH UCHUN</p>{res.tips.map((t, i) => <p key={i} className="text-sm">{t}</p>)}</div>}
              {res.source === 'offline' && <p className="text-[12px] text-muted">Oflayn baholash — taxminiy. Aniq baho uchun ustozingizga yozuvni eshittiring.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
