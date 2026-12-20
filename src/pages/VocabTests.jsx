import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon, shuffle } from '../components/ui.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { Art } from '../components/VocabArt.jsx'
import { speak } from '../lib/voice.js'
import { useGameLang, useGameText } from '../lib/gameLang.js'
import { VOCAB_UNITS, norm } from '../data/vocabTests.js'

// Vocab Tests: Upper-Intermediate lug'at testlari. Tarjima: sayt tili ruscha bo'lsa ruscha, aks holda o'zbekcha
const BEST = 'zis-vocab-best'
const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST) || '{}') } catch (e) { return {} } }
const saveBest = (id, n) => { const b = readBest(); if (!(b[id] >= n)) { b[id] = n; try { localStorage.setItem(BEST, JSON.stringify(b)) } catch (e) {} } }

export default function VocabTests() {
  const { id } = useParams()
  if (id) {
    const i = VOCAB_UNITS.findIndex((u) => u.id === id)
    return i < 0 ? <Navigate to="/vocab" replace /> : <Unit key={id} u={VOCAB_UNITS[i]} n={i + 1} next={VOCAB_UNITS[i + 1]} />
  }
  return <List />
}

function List() {
  const L = useGameText().vocab
  const ru = useGameLang() === 'ru'
  const best = readBest()
  return (
    <div className="flex flex-col gap-8">
      <div className="gr-hero">
        <ParticleGlyph glyph="B2" />
        <div>
          <h1>Vocab Tests</h1>
          <p>{L.lede}</p>
        </div>
      </div>
      <ol className="vt-grid">
        {VOCAB_UNITS.map((u, i) => (
          <li key={u.id}>
            <Link to={`/vocab/${u.id}`} className={`vt-card vt-${u.kind}`}>
              <span className="vt-num" aria-hidden="true">{i + 1}</span>
              <span className="vt-kind">{L.kinds[u.kind]}</span>
              <strong>{u.title}</strong>
              <small lang={ru ? 'ru' : 'uz'}>{ru ? u.tRu : u.tUz}</small>
              {u.kind === 'picture'
                ? <span className="vt-peek" aria-hidden="true">{u.items.slice(0, 4).map((x) => <Art key={x.art} name={x.art} />)}</span>
                : <span className="vt-peek is-words" aria-hidden="true">{[...new Set(u.items.map((x) => x.answer))].slice(0, 3).map((a) => <i key={a}>{a}</i>)}</span>}
              <small className="vt-best">{u.id in best ? L.best(best[u.id], u.items.length) : L.count(u.items.length)}</small>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Unit({ u, n, next }) {
  const L = useGameText().vocab
  const ru = useGameLang() === 'ru'
  const [ans, setAns] = useState({})
  const [checked, setChecked] = useState(false)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const isCross = u.kind === 'crossword'
  const cells = useMemo(() => (isCross ? crossCells(u) : null), [u])
  const ok = (i) => (isCross ? wordCells(u.items[i]).every(([r, c, ch]) => (ans[r + ',' + c] || '') === ch) : norm(ans[i] || '') === norm(u.items[i].answer))
  const score = u.items.filter((_, i) => ok(i)).length
  const set = (k, v) => { setAns((a) => ({ ...a, [k]: v })); setChecked(false) }
  const check = () => { setChecked(true); saveBest(u.id, score) }
  const reveal = () => {
    if (isCross) setAns(Object.fromEntries(u.items.flatMap((x) => wordCells(x).map(([r, c, ch]) => [r + ',' + c, ch]))))
    else setAns(Object.fromEntries(u.items.map((x, i) => [i, x.answer])))
    setChecked(true)
  }
  const again = () => { setAns({}); setChecked(false); window.scrollTo(0, 0) }
  const props = { u, ans, set, checked, ok, ru, L }

  return (
    <article className={`vt-unit vt-${u.kind}`}>
      <Link to="/vocab" className="st-back"><Icon name="arrow" size={18} className="rotate-180" />{L.back}</Link>
      <header className="vt-head">
        <span className="vt-num" aria-hidden="true">{n}</span>
        <div>
          <p className="vt-kind">{L.unit(n)} · {L.kinds[u.kind]}</p>
          <h1>{u.title}</h1>
          <p lang="en" className="vt-task">{u.task.en}</p>
          <p lang={ru ? 'ru' : 'uz'} className="vt-task-tr">{ru ? u.task.ru : u.task.uz}</p>
        </div>
      </header>

      {u.kind === 'picture' ? <Pictures {...props} /> : isCross ? <Crossword {...props} cells={cells} /> : <Rows {...props} />}

      <div className="vt-actions">
        <button className="btn-dark" onClick={check}>{L.check}</button>
        <button className="btn-ghost" onClick={reveal}>{L.show}</button>
        <button className="btn-ghost" onClick={again}>{L.again}</button>
        <p role="status" className="vt-score">{checked && L.score(score, u.items.length)}</p>
      </div>

      {next && <Link to={`/vocab/${next.id}`} className="st-next"><span>{L.next}</span><strong>{next.title}</strong></Link>}
    </article>
  )
}

// Javob tekshirilgandan keyin: to'g'ri javob, tarjima va talaffuz
function Feedback({ x, good, ru, L }) {
  return (
    <span className={`vt-fb ${good ? 'is-ok' : 'is-bad'}`}>
      <button type="button" onClick={() => speak(x.answer)} aria-label={L.say(x.answer)}><Icon name="speaker" size={15} /></button>
      {!good && <b lang="en">{x.answer}</b>}
      <span lang={ru ? 'ru' : 'uz'}>{ru ? x.ru : x.uz}</span>
    </span>
  )
}

function Field({ u, x, i, ans, set, checked, ok, L, bank }) {
  const cls = `vt-field ${checked ? (ok(i) ? 'is-ok' : 'is-bad') : ''}`
  const label = L.answer(i + 1)
  if (u.kind === 'type') return <input className={cls} value={ans[i] || ''} onChange={(e) => set(i, e.target.value)} aria-label={label} placeholder={L.typeHere} autoCapitalize="off" autoComplete="off" spellCheck="false" />
  return (
    <select className={cls} value={ans[i] || ''} onChange={(e) => set(i, e.target.value)} aria-label={label}>
      <option value="">{L.choose}</option>
      {(x.options || bank).map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

function Pictures(p) {
  const bank = useMemo(() => shuffle(p.u.items.map((x) => x.answer)), [p.u])
  return (
    <ol className="vt-pics">
      {p.u.items.map((x, i) => (
        <li key={x.art} className={p.checked ? (p.ok(i) ? 'is-ok' : 'is-bad') : ''}>
          <span className="vt-badge" aria-hidden="true">{i + 1}</span>
          <Art name={x.art} className="vt-art" />
          <Field {...p} x={x} i={i} bank={bank} />
          {p.checked && <Feedback x={x} good={p.ok(i)} ru={p.ru} L={p.L} />}
        </li>
      ))}
    </ol>
  )
}

function Rows(p) {
  const bank = useMemo(() => shuffle(p.u.items.map((x) => x.answer)), [p.u])
  return (
    <ol className="vt-rows">
      {p.u.items.map((x, i) => {
        const [a, b] = x.prompt.includes('___') ? x.prompt.split('___') : [x.prompt + ' ', '']
        return (
          <li key={i}>
            <span className="vt-badge" aria-hidden="true">{i + 1}</span>
            <div>
              <p lang="en">{a}<Field {...p} x={x} i={i} bank={bank} />{b}{x.base && <em className="vt-base">{x.base}</em>}</p>
              {p.checked && <Feedback x={x} good={p.ok(i)} ru={p.ru} L={p.L} />}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

// Krossvord: at = [qator, ustun, 'a' (gorizontal) | 'd' (vertikal), raqam]
const wordCells = (x) => { const [r, c, d] = x.at; return [...x.answer.toUpperCase()].map((ch, k) => [d === 'd' ? r + k : r, d === 'a' ? c + k : c, ch]) }
function crossCells(u) {
  const m = {}
  u.items.forEach((x, i) => wordCells(x).forEach(([r, c], k) => {
    const key = r + ',' + c
    m[key] = m[key] || { r, c, words: [] }
    m[key].words.push(i)
    if (k === 0) m[key].num = x.at[3]
  }))
  return m
}

function Crossword({ u, ans, set, checked, ok, ru, L, cells }) {
  const [w, h] = u.size
  const dir = useRef('a')
  const refs = useRef({})
  const has = (r, c) => !!cells[r + ',' + c]
  const step = (r, c, k) => (dir.current === 'a' ? [r, c + k] : [r + k, c])
  const focus = (r, c) => refs.current[r + ',' + c]?.focus()
  const onFocus = (r, c) => {
    const across = has(r, c - 1) || has(r, c + 1), down = has(r - 1, c) || has(r + 1, c)
    if (dir.current === 'a' && !across && down) dir.current = 'd'
    if (dir.current === 'd' && !down && across) dir.current = 'a'
  }
  const onChange = (r, c, v) => {
    const ch = v.slice(-1).toUpperCase().replace(/[^A-Z]/g, '')
    set(r + ',' + c, ch)
    if (ch) { const [nr, nc] = step(r, c, 1); if (has(nr, nc)) focus(nr, nc) }
  }
  const onKey = (r, c, e) => {
    if (e.key === 'Backspace' && !ans[r + ',' + c]) { const [pr, pc] = step(r, c, -1); if (has(pr, pc)) { e.preventDefault(); focus(pr, pc) } }
    const mv = { ArrowRight: [0, 1, 'a'], ArrowLeft: [0, -1, 'a'], ArrowDown: [1, 0, 'd'], ArrowUp: [-1, 0, 'd'] }[e.key]
    if (mv && has(r + mv[0], c + mv[1])) { e.preventDefault(); dir.current = mv[2]; focus(r + mv[0], c + mv[1]) }
  }
  const startWord = (i) => { const [r, c, d] = u.items[i].at; dir.current = d; focus(r, c) }
  const cellOk = (cell) => cell.words.every(ok)
  const order = (d) => u.items.map((x, i) => [x, i]).filter(([x]) => x.at[2] === d).sort((a, b) => a[0].at[3] - b[0].at[3])

  return (
    <div className="vt-cross">
      <div className="vt-grid-x" style={{ gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))`, maxWidth: w * 46 }} role="group" aria-label={L.kinds.crossword}>
        {Array.from({ length: w * h }, (_, k) => {
          const r = Math.floor(k / w), c = k % w, cell = cells[r + ',' + c]
          if (!cell) return <span key={k} className="vt-void" />
          return (
            <span key={k} className={`vt-cell ${checked ? (cellOk(cell) ? 'is-ok' : 'is-bad') : ''}`}>
              {cell.num && <b aria-hidden="true">{cell.num}</b>}
              <input ref={(el) => { refs.current[r + ',' + c] = el }} value={ans[r + ',' + c] || ''} maxLength={2}
                onFocus={() => onFocus(r, c)} onChange={(e) => onChange(r, c, e.target.value)} onKeyDown={(e) => onKey(r, c, e)}
                aria-label={L.cell(r + 1, c + 1)} autoCapitalize="characters" autoComplete="off" spellCheck="false" />
            </span>
          )
        })}
      </div>
      <div className="vt-clues">
        {[['a', L.across], ['d', L.down]].map(([d, title]) => (
          <section key={d}>
            <h2>{title}</h2>
            <ol>
              {order(d).map(([x, i]) => (
                <li key={i}>
                  <button type="button" onClick={() => startWord(i)}><b>{x.at[3]}</b> {x.prompt} <span className="vt-len">({x.answer.length})</span></button>
                  {checked && <Feedback x={x} good={ok(i)} ru={ru} L={L} />}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}
