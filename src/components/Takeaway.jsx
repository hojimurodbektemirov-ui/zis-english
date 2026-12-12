import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { TAKEAWAY } from '../data/takeaway.js'
import { matches, takeawayRows, toWord, isSynonym, usedIn } from '../lib/takeaway.js'
import { speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'
import { Icon } from './ui.jsx'

// Test tugagach: o'quvchi savoldagi iboraning matndagi (yoki audiodagi) parafrazasini o'zi topib yozadi.
// Javob o'zi ochilmaydi: avval urinish, keyin joyi (paragraf / audio parchasi), oxirida javob.
export default function Takeaway({ title, questions, lines, startAt = 1, audio = false }) {
  const rows = takeawayRows(TAKEAWAY[title] || [], questions, lines)
  const [ans, setAns] = useState({})
  const [state, setState] = useState({}) // i → 'ok' | 'bad' | 'shown'
  const [hint, setHint] = useState({})
  const [saved, setSaved] = useState('')
  const played = useRef(false)
  useEffect(() => () => { if (played.current) stopSpeaking() }, [])
  if (!rows.length) return null

  const closed = (i) => state[i] === 'ok' || state[i] === 'shown'
  const found = rows.filter((_, i) => state[i] === 'ok').length
  const finished = rows.every((_, i) => closed(i))
  const check = (i) => { if ((ans[i] || '').trim()) setState((s) => ({ ...s, [i]: matches(ans[i], rows[i].t, rows[i].q) ? 'ok' : 'bad' })) }
  function help(i) {
    setHint((h) => ({ ...h, [i]: true }))
    if (audio) { played.current = true; speakDialog([lines[rows[i].line]]) }
  }
  async function save() {
    try { await api.addMyWords(rows.filter((_, i) => closed(i)).map(toWord)); setSaved('ok') }
    catch (e) { setSaved(e.message) }
  }

  return (
    <section className="card p-5 sm:p-6 flex flex-col gap-4" aria-label="Language Takeaway">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-2xl font-bold">Language Takeaway</h3>
        <span className="font-semibold text-muted tabular-nums" role="status">{found} / {rows.length} topildi</span>
      </div>
      <p className="text-[15px] text-muted">IELTS savollari {audio ? 'audiodagi' : 'matndagi'} fikrni boshqa so‘zlar bilan aytadi: <strong>many people</strong> = <strong>a significant number of individuals</strong>. Belgilangan ibora {audio ? 'audioda' : 'matnda'} qanday aytilganini toping va yozing.</p>
      <ol className="flex flex-col divide-y divide-line">
        {rows.map((r, i) => {
          const at = r.sentence.toLowerCase().indexOf(r.q.toLowerCase())
          return (
            <li key={i} className="py-4 flex flex-col gap-2">
              <p><span className="text-muted mr-2">{startAt + r.n}.</span>{r.sentence.slice(0, at)}<mark className="bg-indigo-soft text-ink font-semibold rounded px-1">{r.sentence.slice(at, at + r.q.length)}</mark>{r.sentence.slice(at + r.q.length)}</p>
              {r.opposite && !closed(i) && <p className="text-sm text-muted">Bu yerda qarama-qarshi ma’no beruvchi iborani toping.</p>}
              {closed(i) ? (
                <p className={`rounded-xl px-3 py-2 ${state[i] === 'ok' ? 'bg-green-50 text-green-800' : 'bg-paper'}`}><strong>{r.opposite ? '≠' : '='} {r.t}</strong> · {r.uz}</p>
              ) : (
                <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); check(i) }}>
                  <input className="input h-11 flex-1 min-w-[180px]" aria-label={`“${r.q}” iborasining ${audio ? 'audiodagi' : 'matndagi'} varianti`} aria-invalid={state[i] === 'bad'} value={ans[i] || ''} onChange={(e) => { setAns({ ...ans, [i]: e.target.value }); if (state[i]) setState({ ...state, [i]: undefined }) }} autoComplete="off" spellCheck={false} maxLength={200} />
                  <button className="btn-dark h-11 px-4">Tekshirish</button>
                  {audio
                    ? ttsSupported() && <button type="button" className="btn-ghost h-11 px-4" onClick={() => help(i)}><Icon name="speaker" size={18} />Parchani eshitish</button>
                    : !hint[i] && <button type="button" className="btn-ghost h-11 px-4" onClick={() => help(i)}>Qayerda?</button>}
                </form>
              )}
              {!closed(i) && hint[i] && !audio && <p className="text-sm text-muted">{lines[r.line][0] ? `${lines[r.line][0]} paragrafdan qidiring. ` : ''}Birinchi so‘zi: <strong>{r.t.split(' ')[0]}</strong></p>}
              {state[i] === 'bad' && (
                <p role="alert" className="text-sm text-red-800 flex flex-wrap items-center gap-x-3">Hali to‘g‘ri emas, iborani to‘liq yozing.
                  <button type="button" className="underline font-semibold min-h-[44px]" onClick={() => setState({ ...state, [i]: 'shown' })}>Javobni ko‘rish</button>
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {rows.some((_, i) => closed(i)) && (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-indigo" onClick={save} disabled={saved === 'ok' && finished}><Icon name="plus" size={18} />Lug‘atimga saqlash</button>
          {saved && <p role="status" className={`text-sm ${saved === 'ok' ? 'text-green-800' : 'text-red-800'}`}>{saved === 'ok' ? 'Saqlandi. Endi bu iboralarni Writing bo‘limida ishlating.' : saved}</p>}
        </div>
      )}
    </section>
  )
}

// Writing: takeaway'dan yig'ilgan sinonimlar; inshoda ishlatilgani belgilanadi
export function TakeawayBank({ text }) {
  const [words, setWords] = useState([])
  useEffect(() => { api.myWords().then((w) => setWords(w.filter(isSynonym).slice(0, 12))).catch(() => {}) }, []) // ixtiyoriy yordamchi: yuklanmasa ko'rsatilmaydi
  if (!words.length) return null
  const used = words.filter((w) => usedIn(text, w.en)).length
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">Takeaway iboralaringiz <span className="text-muted">· {used} ta ishlatildi</span></p>
      <ul className="flex flex-wrap gap-2">
        {words.map((w) => {
          const on = usedIn(text, w.en)
          return <li key={w.en} className={`rounded-xl px-3 py-1.5 text-sm ${on ? 'bg-green-50 text-green-800' : 'bg-paper'}`}>{on && '✓ '}<strong>{w.en}</strong> <span className="opacity-80">{w.def}</span></li>
        })}
      </ul>
    </div>
  )
}
