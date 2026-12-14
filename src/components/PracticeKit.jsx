import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, Bar } from './ui.jsx'
import { QuizBlock } from './ExamKit.jsx'
import { speak, speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'
import { diffWords, similarity, shuffleOptions, pictureQuiz } from '../lib/practice.js'
import { sentences } from '../data/practice/helpers.js'

// Practice bo'limining mashq o'ynatgichlari: Listening, Listening test, Diktant, Shadowing (maqola va suhbat)

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

function PlayButton({ playing, onPlay, onStop, color, size = 'lg', label = 'Audioni eshitish' }) {
  const big = size === 'lg'
  return (
    <button onClick={playing ? onStop : onPlay} disabled={!ttsSupported()} aria-label={playing ? 'To‘xtatish' : label}
      className={`${big ? 'w-20 h-20' : 'w-11 h-11'} rounded-full text-white grid place-items-center shrink-0 shadow-chunk disabled:opacity-40`} style={{ background: color }}>
      <Icon name={playing ? 'x' : 'speaker'} size={big ? 36 : 20} />
    </button>
  )
}

function NoTts() {
  return ttsSupported() ? null : <p className="text-sm text-red-700">Brauzeringiz ovozli o‘qishni qo‘llamaydi — Chrome yoki Edge’dan foydalaning.</p>
}

function Script({ ex, color }) {
  return (
    <div className="card p-6 flex flex-col gap-1.5 text-[15px]">
      <p className="eyebrow mb-1">Transcript</p>
      {ex.script.map(([w, l], i) => <p key={i}>{Object.keys(ex.names).length > 1 && <strong className="mr-2" style={{ color }}>{ex.names[w]}:</strong>}{l}</p>)}
    </div>
  )
}

// ───────── Listening mashqi ─────────
export function ListeningPlayer({ ex, color, onDone }) {
  const qs = useMemo(() => shuffleOptions(ex.questions), [ex])
  const [playing, setPlaying] = useState(false)
  const [plays, setPlays] = useState(0)
  const [show, setShow] = useState(false)
  useEffect(() => () => stopSpeaking(), [])
  const play = () => { speakDialog(ex.script, { onEnd: () => setPlaying(false) }); setPlaying(true); setPlays((p) => p + 1) }
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-6 flex flex-wrap items-center gap-5">
        <PlayButton playing={playing} onPlay={play} onStop={() => { stopSpeaking(); setPlaying(false) }} color={color} />
        <div className="flex-1 min-w-[220px]">
          <p className="text-muted text-[15px]">Avval savollarni o‘qing, keyin tinglang. Kerak bo‘lsa yana eshiting.{plays > 0 && ` Eshitildi: ${plays} marta.`}</p>
          <NoTts />
        </div>
        <button className="btn-ghost h-10" onClick={() => setShow(!show)}>{show ? 'Matnni yashirish' : 'Matnni ko‘rish'}</button>
      </div>
      {show && <Script ex={ex} color={color} />}
      <QuizBlock key={ex.id} questions={qs} onDone={(n, t) => { setShow(true); onDone(n, t, { plays }) }} />
    </div>
  )
}

// ───────── Listening test: bir darajadagi bir nechta qism, audio 2 martadan, matn oxirida ─────────
export function ListeningTest({ parts: raw, color, onDone, minutes }) {
  const parts = useMemo(() => raw.map((p) => ({ ...p, questions: shuffleOptions(p.questions) })), [raw])
  const [ans, setAns] = useState({})
  const [checked, setChecked] = useState(false)
  const [plays, setPlays] = useState({})
  const [playing, setPlaying] = useState(null)
  useEffect(() => () => stopSpeaking(), [])
  const all = parts.flatMap((p, pi) => p.questions.map((q, qi) => ({ q, k: pi + ':' + qi })))
  const filled = all.every(({ k }) => ans[k] !== undefined && ans[k] !== '')
  function play(pi) {
    if ((plays[pi] || 0) >= 2) return
    setPlays((p) => ({ ...p, [pi]: (p[pi] || 0) + 1 })); setPlaying(pi)
    speakDialog(parts[pi].script, { onEnd: () => setPlaying(null) })
  }
  function check() {
    setChecked(true); stopSpeaking(); setPlaying(null)
    const isOk = ({ q, k }) => (q.type === 'gap' ? q.accept.includes(String(ans[k] || '').trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')) : ans[k] === q.answer)
    const n = all.filter(isOk).length
    onDone(n, all.length)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  let start = 1
  return (
    <div className="flex flex-col gap-6">
      <div className="card p-5 text-[15px] leading-relaxed">
        <strong>Test qoidalari:</strong> {parts.length} ta qism, {all.length} ta savol{minutes ? `, taxminan ${minutes} daqiqa` : ''}. Har bir audio ko‘pi bilan <strong>2 marta</strong> eshittiriladi. Matn (transcript) test tugagandan keyin ochiladi.
        <NoTts />
      </div>
      {parts.map((p, pi) => {
        const from = start; start += p.questions.length
        const left = 2 - (plays[pi] || 0)
        return (
          <section key={p.id} className="flex flex-col gap-4">
            <div className="card p-5 flex flex-wrap items-center gap-4">
              <PlayButton size="sm" playing={playing === pi} onPlay={() => play(pi)} onStop={() => { stopSpeaking(); setPlaying(null) }} color={left > 0 || playing === pi ? color : '#9CA3AF'} />
              <div className="flex-1 min-w-[200px]"><p className="eyebrow">{pi + 1}-qism · {from}–{start - 1}-savollar</p><h3 className="font-bold text-lg">{p.emoji} {p.title}</h3></div>
              <span className="chip bg-paper">{checked ? 'Tugadi' : `Qolgan: ${Math.max(0, left)} marta`}</span>
            </div>
            {checked && <Script ex={p} color={color} />}
            <QuizBlock questions={p.questions} startAt={from} hideSubmit checked={checked}
              value={Object.fromEntries(p.questions.map((_, qi) => [qi, ans[pi + ':' + qi]]))}
              onChange={(qi, v) => setAns((a) => ({ ...a, [pi + ':' + qi]: v }))} />
          </section>
        )
      })}
      {!checked && <div className="flex items-center gap-3"><button className="btn-dark" disabled={!filled} onClick={check}><Icon name="check" />Testni yakunlash</button>{!filled && <span className="text-sm text-muted">Barcha savollarga javob bering.</span>}</div>}
    </div>
  )
}

// ───────── Diktant ─────────
export function Dictation({ lines, color, onDone }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [res, setRes] = useState([]) // har gap uchun diffWords natijasi
  const input = useRef(null)
  const cur = lines[i]
  const shown = res[i]
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => { if (cur) { const t = setTimeout(() => speak(cur), 300); input.current?.focus(); return () => clearTimeout(t) } }, [i]) // eslint-disable-line
  const done = i >= lines.length
  const total = res.reduce((s, r) => s + r.total, 0), score = res.reduce((s, r) => s + r.score, 0)

  function check() {
    const r = diffWords(cur, text)
    const next = [...res]; next[i] = r; setRes(next)
  }
  function next() {
    setText('')
    if (i + 1 >= lines.length) { const t = res.reduce((s, r) => s + r.total, 0), n = res.reduce((s, r) => s + r.score, 0); onDone(n, t) }
    setI(i + 1)
  }
  if (done) return (
    <div className="card p-6 flex flex-col gap-4">
      <p className="eyebrow">Natija</p>
      <p className="font-display text-4xl font-bold">{total ? Math.round((score / total) * 100) : 0}%</p>
      <p className="text-muted">{score} / {total} so‘z to‘g‘ri yozildi.</p>
      <ol className="flex flex-col gap-2">{res.map((r, k) => <li key={k}><Diff r={r} /></li>)}</ol>
      <button className="btn-ghost self-start" onClick={() => { setRes([]); setI(0) }}><Icon name="refresh" />Qayta yozish</button>
    </div>
  )
  return (
    <div className="card p-6 flex flex-col gap-5">
      <div className="flex items-center gap-4"><div className="flex-1"><Bar pct={(i / lines.length) * 100} color={color} /></div><span className="font-semibold text-muted">{i + 1}/{lines.length}</span></div>
      <div className="flex flex-wrap gap-2">
        <button className="btn-dark" onClick={() => speak(cur)}><Icon name="speaker" />Eshitish</button>
        <button className="btn-ghost" onClick={() => speak(cur, { rate: 0.6 })}>🐢 Sekin</button>
      </div>
      <NoTts />
      <label className="flex flex-col gap-2">
        <span className="text-sm text-muted">Eshitganingizni yozing (Enter — tekshirish):</span>
        <textarea ref={input} rows={2} className="input h-auto py-3 text-lg" value={text} disabled={!!shown} spellCheck={false} autoComplete="off"
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (shown) next(); else if (text.trim()) check() } }} />
      </label>
      {shown && <Diff r={shown} />}
      <div className="flex gap-2">
        {!shown ? <button className="btn-dark" disabled={!text.trim()} onClick={check}><Icon name="check" />Tekshirish</button>
          : <button className="btn-dark" onClick={next}>{i + 1 >= lines.length ? 'Natijani ko‘rish' : 'Keyingi gap'}<Icon name="arrow" /></button>}
      </div>
    </div>
  )
}

function Diff({ r }) {
  return (
    <div className="rounded-2xl bg-paper p-3 text-lg leading-relaxed">
      {r.parts.map((p, k) => <span key={k} className={`mr-1.5 ${p.ok ? 'text-green-800' : 'text-red-700 underline decoration-2'}`}>{p.w}</span>)}
      <span className="ml-2 text-sm text-muted">{r.score}/{r.total}</span>
      {r.extra.length > 0 && <p className="text-sm text-muted mt-1">Ortiqcha yoki noto‘g‘ri: <span className="line-through">{r.extra.join(' ')}</span></p>}
    </div>
  )
}

// ───────── Shadowing: tinglang va takrorlang ─────────
// lines: [{ text, who?, mine? }] — mine: o'quvchi aytadigan gap (suhbatda o'z roli)
export function Shadowing({ lines, names, color, onDone }) {
  const [scores, setScores] = useState({})
  const [heard, setHeard] = useState({})
  const [listening, setListening] = useState(null)
  const [playingAll, setPlayingAll] = useState(false)
  const rec = useRef(null)
  useEffect(() => () => { stopSpeaking(); try { rec.current?.abort() } catch (e) {} }, [])
  const mine = lines.map((l, k) => [l, k]).filter(([l]) => l.mine !== false)
  const doneN = mine.filter(([, k]) => scores[k] != null).length
  const finished = useRef(false)

  function say(k) {
    if (!SR) return
    try { rec.current?.abort() } catch (e) {}
    stopSpeaking()
    const r = new SR(); rec.current = r
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 3
    r.onresult = (e) => {
      const alts = [...e.results[0]].map((a) => a.transcript)
      const best = alts.map((t) => [t, similarity(lines[k].text, t)]).sort((a, b) => b[1] - a[1])[0]
      setHeard((h) => ({ ...h, [k]: best[0] }))
      setScores((s) => {
        const n = { ...s, [k]: Math.max(s[k] ?? 0, best[1]) }
        const all = mine.every(([, j]) => n[j] != null)
        if (all && !finished.current) { finished.current = true; const avg = mine.reduce((a, [, j]) => a + n[j], 0) / mine.length; setTimeout(() => onDone(Math.round(avg), 100), 0) }
        return n
      })
    }
    r.onend = () => setListening(null)
    r.onerror = () => setListening(null)
    setListening(k); r.start()
  }
  function selfMark(k) { // nutq tanib olish bo'lmasa — o'zini baholash
    setScores((s) => {
      const n = { ...s, [k]: 100 }
      if (mine.every(([, j]) => n[j] != null) && !finished.current) { finished.current = true; setTimeout(() => onDone(100, 100, { self: true }), 0) }
      return n
    })
  }
  function playAll() {
    if (playingAll) { stopSpeaking(); setPlayingAll(false); return }
    setPlayingAll(true)
    speakDialog(lines.map((l) => [l.who || 'F', l.text]), { onEnd: () => setPlayingAll(false) })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="card p-5 flex flex-wrap items-center gap-4">
        <PlayButton size="sm" playing={playingAll} onPlay={playAll} onStop={playAll} color={color} label="Hammasini eshitish" />
        <p className="flex-1 min-w-[220px] text-[15px] text-muted">Avval butun matnni eshiting. Keyin har bir gapni tinglab, <strong>xuddi shunday ohangda</strong> takrorlang. {SR ? 'Mikrofon tugmasini bosib gapiring — talaffuzingiz baholanadi.' : 'Brauzeringiz nutqni tanimaydi (Chrome yoki Edge kerak) — takrorlab, o‘zingiz belgilang.'}</p>
        <span className="chip bg-paper">{doneN}/{mine.length}</span>
      </div>
      <NoTts />
      <ol className="flex flex-col gap-2">
        {lines.map((l, k) => {
          const sc = scores[k]
          const tone = sc == null ? '' : sc >= 80 ? 'border-green-600 bg-green-50' : sc >= 50 ? 'border-amber-500 bg-amber-50' : 'border-red-400 bg-red-50'
          return (
            <li key={k} className={`rounded-2xl border p-3 flex flex-wrap items-center gap-3 ${l.mine === false ? 'border-line bg-paper' : tone || 'border-line bg-white'}`}>
              <button className="w-10 h-10 rounded-full grid place-items-center bg-white border border-line hover:border-ink shrink-0" onClick={() => speak(l.text, { gender: l.who === 'M' ? 'm' : 'f' })} aria-label="Gapni eshitish"><Icon name="speaker" size={18} /></button>
              <p className="flex-1 min-w-[200px] text-[16px]">{names && l.who && <strong className="mr-2" style={{ color }}>{names[l.who]}:</strong>}{l.text}
                {heard[k] && <span className="block text-sm text-muted mt-0.5">Siz: “{heard[k]}”</span>}</p>
              {l.mine !== false && (
                <span className="flex items-center gap-2">
                  {sc != null && <strong className="w-12 text-right">{sc}%</strong>}
                  {SR ? <button className={`h-10 px-3 rounded-xl font-semibold flex items-center gap-1.5 ${listening === k ? 'bg-red-600 text-white' : 'bg-ink text-white'}`} onClick={() => say(k)}><Icon name="mic" size={18} />{listening === k ? 'Gapiring…' : 'Aytish'}</button>
                    : <button className="btn-ghost h-10" onClick={() => selfMark(k)}><Icon name="check" size={18} />Aytdim</button>}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// ───────── Qoida + mashq (Grammar, Word Skills, Vocabulary mashqlari) ─────────
export function RulePlayer({ x, color, soft, onDone }) {
  const qs = useMemo(() => shuffleOptions(x.questions), [x])
  return (
    <div className="flex flex-col gap-5">
      {x.rule && (
        <div className="card p-6 flex flex-col gap-3">
          <p className="eyebrow">Qoida</p>
          <p className="text-[16px] leading-relaxed">{x.rule}</p>
          {x.examples?.length > 0 && <ul className="flex flex-col gap-1.5">{x.examples.map((e) => (
            <li key={e} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: soft }}>
              <button className="w-8 h-8 rounded-full grid place-items-center bg-white shrink-0" onClick={() => speak(e)} aria-label="Eshitish"><Icon name="speaker" size={16} /></button>
              <span className="font-semibold">{e}</span>
            </li>))}</ul>}
        </div>
      )}
      <QuizBlock key={x.id} questions={qs} onDone={(n, t) => onDone(n, t)} />
    </div>
  )
}

// ───────── Reading ─────────
export function ReadingPlayer({ x, color, onDone }) {
  const qs = useMemo(() => shuffleOptions(x.questions), [x])
  const words = x.text.join(' ').split(/\s+/).length
  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <article className="card p-6 flex flex-col gap-3 lg:sticky lg:top-[92px] lg:max-h-[calc(100vh-110px)] lg:overflow-auto">
        <div className="flex items-center justify-between gap-2"><p className="eyebrow">Matn · {words} so‘z</p>
          <button className="btn-ghost h-9 px-3 text-sm" onClick={() => speakDialog(x.text.map((t) => ['F', t]))}><Icon name="speaker" size={16} />Tinglash</button></div>
        {x.text.map((p, i) => <p key={i} className="text-[16px] leading-relaxed">{p}</p>)}
      </article>
      <QuizBlock key={x.id} questions={qs} onDone={(n, t) => onDone(n, t)} />
    </div>
  )
}

// ───────── Rasmli lug'at: kartochkalar + test ─────────
export function PictureVocab({ x, color, soft, onDone }) {
  const [mode, setMode] = useState('learn')
  const [seed, setSeed] = useState(0)
  const qs = useMemo(() => shuffleOptions(pictureQuiz(x.words)), [x, seed])
  const [flip, setFlip] = useState({})
  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start">
        {[['learn', 'O‘rganish'], ['quiz', 'Test']].map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setSeed(seed + 1) }} className={`h-10 px-4 rounded-xl font-semibold ${mode === k ? 'bg-ink text-white' : 'text-muted'}`}>{l}</button>)}
      </div>
      {mode === 'learn' ? (
        <>
          <p className="text-muted text-[15px]">Rasmni bosing — so‘z ovoz bilan o‘qiladi va tarjimasi chiqadi. Hammasini o‘rgangach, “Test” ga o‘ting.</p>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))]">
            {x.words.map(([e, en, uz]) => (
              <button key={en} onClick={() => { speak(en); setFlip((f) => ({ ...f, [en]: true })) }} className="card p-4 flex flex-col items-center gap-2 hover:border-ink transition">
                <span className="text-5xl" aria-hidden>{e}</span>
                <span className="font-bold text-lg">{en}</span>
                <span className={`text-sm ${flip[en] ? 'text-muted' : 'invisible'}`}>{uz}</span>
              </button>
            ))}
          </div>
          <button className="btn-dark self-start" onClick={() => setMode('quiz')}>Testni boshlash<Icon name="arrow" /></button>
        </>
      ) : (
        <div className="[&_li_button]:text-2xl">
          <QuizBlock key={seed} questions={qs} onDone={(n, t) => onDone(n, t)} />
        </div>
      )}
    </div>
  )
}

// Maqola matnini shadowing qatorlariga aylantirish
export const articleLines = (text) => sentences(text).map((t) => ({ text: t, who: 'F' }))
export const useArticleLines = (text) => useMemo(() => articleLines(text), [text])
