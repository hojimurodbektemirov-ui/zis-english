import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui.jsx'
import { QuizBlock } from '../components/ExamKit.jsx'
import { speak } from '../lib/voice.js'
import { mistakes, sourceName } from '../lib/mistakes.js'
import { MOVIE_WORDS } from '../data/movies.js'
import { SPELL_LISTS } from '../data/practice/spelling.js'

// Xatolar daftari: hamma mashqdagi xatolar bir joyda; qayta ishlab to'g'ri topilgani daftardan chiqadi
const GLOSS = { ...Object.fromEntries(SPELL_LISTS.flatMap((l) => l.words.map((w) => [w.w, w.uz]))), ...MOVIE_WORDS }
const answerOf = (q) => (q.type === 'mcq' ? q.options[q.answer] : q.type === 'gap' ? q.accept[0] : q.answer)
const mineOf = (x) => (x.mine == null || x.mine === '' ? '—' : x.q.type === 'mcq' ? x.q.options[x.mine] : x.mine)
const ago = (t) => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'bugun' : d === 1 ? 'kecha' : d + ' kun oldin' }

export default function Mistakes() {
  const [rev, setRev] = useState(0)
  const all = useMemo(() => mistakes.list(), [rev])
  const [src, setSrc] = useState('all')
  const [mode, setMode] = useState(null) // null | 'q' | 'w'
  const sources = [...new Set(all.map((x) => sourceName(x.from)))]
  const shown = src === 'all' ? all : all.filter((x) => sourceName(x.from) === src)
  const qs = shown.filter((x) => x.kind === 'q'), ws = shown.filter((x) => x.kind === 'w')
  const refresh = () => setRev(rev + 1)

  if (mode === 'q') return <QuestionDrill items={[...qs].sort((a, b) => b.n - a.n).slice(0, 10)} back={() => { setMode(null); refresh() }} />
  if (mode === 'w') return <WordDrill items={[...ws].sort((a, b) => b.n - a.n).slice(0, 15)} back={() => { setMode(null); refresh() }} />
  return (
    <div className="flex flex-col gap-8">
      <Link to="/practice" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha bo‘limlar</Link>
      <div>
        <h1 className="font-display text-4xl font-bold">Xatolar daftari</h1>
        <p className="text-muted text-lg mt-2">Mashqlarda xato qilgan savol va so‘zlaringiz shu yerga o‘zi yig‘iladi. Qayta ishlab to‘g‘ri topsangiz, daftardan chiqadi.</p>
      </div>
      {all.length === 0 ? (
        <div className="card p-8 flex flex-col gap-3 items-start">
          <p className="text-lg font-semibold">Daftar hozircha bo‘sh.</p>
          <p className="text-muted">Istalgan mashqni ishlang: IELTS, CEFR, diktant, Spelling yoki Movie Dictation. Xatolaringiz shu yerda paydo bo‘ladi.</p>
          <Link to="/practice" className="btn-lime">Mashqlarni ochish<Icon name="arrow" /></Link>
        </div>
      ) : (
        <>
          {sources.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Manba">
              {['all', ...sources].map((s) => <button key={s} aria-pressed={src === s} className={`btn-ghost h-10 ${src === s ? 'border-ink' : ''}`} onClick={() => setSrc(s)}>{s === 'all' ? 'Hammasi' : s} <span className="text-muted">{s === 'all' ? all.length : all.filter((x) => sourceName(x.from) === s).length}</span></button>)}
            </div>
          )}
          {ws.length > 0 && (
            <section className="card p-6 flex flex-col gap-4" aria-label="So‘zlar">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold flex-1">So‘zlar <span className="text-muted font-semibold">{ws.length}</span></h2>
                <button className="btn-lime" onClick={() => setMode('w')}><Icon name="pen" />Eshitib yozish</button>
              </div>
              <ul className="flex flex-wrap gap-2">
                {ws.map((x) => (
                  <li key={x.key}><button className="chip bg-paper text-[15px]" onClick={() => speak(x.w)} title={sourceName(x.from)}>
                    <b>{x.w}</b>{GLOSS[x.w] && <span className="text-muted">— {GLOSS[x.w]}</span>}{x.n > 1 && <span className="text-red-700">×{x.n}</span>}
                  </button></li>
                ))}
              </ul>
            </section>
          )}
          {qs.length > 0 && (
            <section className="flex flex-col gap-4" aria-label="Savollar">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold flex-1">Savollar <span className="text-muted font-semibold">{qs.length}</span></h2>
                <button className="btn-lime" onClick={() => setMode('q')}><Icon name="refresh" />Qayta ishlash</button>
              </div>
              <ol className="flex flex-col gap-3">
                {qs.map((x) => (
                  <li key={x.key} className="card p-5 flex flex-col gap-2">
                    <p className="text-sm text-muted">{sourceName(x.from)} · {ago(x.at)}{x.n > 1 ? ` · ${x.n} marta xato` : ''}</p>
                    <p className="font-semibold">{x.q.text}</p>
                    <p className="text-[15px]"><span className="text-red-700">Siz: {mineOf(x)}</span> · <span className="text-green-800 font-semibold">To‘g‘ri: {answerOf(x.q)}</span></p>
                    {x.q.explain && <p className="text-[15px] text-ink/80">{x.q.explain}</p>}
                    <div className="flex gap-2">
                      <Link to={x.from} className="btn-ghost h-10">Mashqni ochish</Link>
                      <button className="btn-ghost h-10" onClick={() => { mistakes.remove(x.key); refresh() }}>O‘chirish</button>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  )
}

// savollar QuizBlock orqali qayta ishlanadi: u o'zi to'g'rilarini daftardan chiqaradi, xatolarini qayta yozadi
function QuestionDrill({ items, back }) {
  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <button className="btn-ghost h-10 self-start" onClick={back}><Icon name="back" />Daftarga qaytish</button>
      <h1 className="font-display text-3xl font-bold">Xatolarni qayta ishlash</h1>
      <p className="text-muted">Ba’zi savollar matnga tayanadi — esdan chiqqan bo‘lsa, daftardagi “Mashqni ochish” tugmasi bilan matnga qayting.</p>
      <QuizBlock questions={items.map((x) => x.q)} />
    </div>
  )
}

function WordDrill({ items, back }) {
  const [i, setI] = useState(0)
  const [text, setText] = useState('')
  const [res, setRes] = useState(null) // null | true | false
  const [right, setRight] = useState(0)
  const input = useRef(null)
  const x = items[i]
  if (!x) return (
    <div className="card p-8 flex flex-col gap-4 items-start max-w-xl">
      <p className="font-display text-4xl font-bold">{right} / {items.length}</p>
      <p className="text-muted">To‘g‘ri yozilgan so‘zlar daftardan chiqdi.</p>
      <button className="btn-lime" onClick={back}>Daftarga qaytish</button>
    </div>
  )
  function check() {
    const ok = text.trim().toLowerCase() === x.w
    setRes(ok)
    if (ok) { setRight(right + 1); mistakes.remove(x.key) } else mistakes.add([{ key: x.key, kind: 'w', w: x.w, from: x.from }])
  }
  function next() { setI(i + 1); setText(''); setRes(null); setTimeout(() => { speak(items[i + 1]?.w || ''); input.current?.focus() }, 50) }
  return (
    <div className="flex flex-col gap-5 max-w-xl">
      <button className="btn-ghost h-10 self-start" onClick={back}><Icon name="back" />Daftarga qaytish</button>
      <p className="text-muted font-semibold">{i + 1} / {items.length}</p>
      <div className="flex gap-2">
        <button className="btn-indigo" onClick={() => speak(x.w)}><Icon name="speaker" />Eshitish</button>
        <button className="btn-ghost" onClick={() => speak(x.w, { rate: 0.6 })}>🐢 Sekin</button>
      </div>
      {GLOSS[x.w] && <p className="text-muted">Ma’nosi: {GLOSS[x.w]}</p>}
      <input ref={input} className="input text-xl" value={text} disabled={res !== null} onChange={(e) => setText(e.target.value)} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="So‘zni yozing"
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (res === null) { if (text.trim()) check() } else next() } }} />
      {res === null
        ? <button className="btn-dark self-start" disabled={!text.trim()} onClick={check}><Icon name="check" />Tekshirish</button>
        : <div className="flex flex-col gap-3 items-start">
            <p className={`text-lg font-semibold ${res ? 'text-green-800' : 'text-red-700'}`}>{res ? 'To‘g‘ri!' : `To‘g‘risi: ${x.w}`}</p>
            <button className="btn-lime" onClick={next}>Keyingi<Icon name="arrow" /></button>
          </div>}
    </div>
  )
}
