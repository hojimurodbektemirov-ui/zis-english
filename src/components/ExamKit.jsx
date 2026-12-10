import { useState } from 'react'
import { Icon } from './ui.jsx'

// IELTS/CEFR natijalari tarixi — har bir foydalanuvchi uchun brauzerda saqlanadi
const KEY = (uid) => 'zis-exam-history-' + uid
export function loadHistory(uid) { try { return JSON.parse(localStorage.getItem(KEY(uid)) || '[]') } catch (e) { return [] } }
export function saveResult(uid, row) {
  const list = [{ at: new Date().toISOString(), ...row }, ...loadHistory(uid)].slice(0, 30)
  try { localStorage.setItem(KEY(uid), JSON.stringify(list)) } catch (e) {}
  return list
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start flex-wrap">
      {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)} className={`h-11 px-4 rounded-xl font-semibold ${value === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>)}
    </div>
  )
}

const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')
const isRight = (q, a) => (q.type === 'gap' ? q.accept.includes(norm(a || '')) : q.type === 'tfng' ? a === q.answer : a === q.answer)

// Savollar bloki: TRUE/FALSE/NOT GIVEN, test (mcq) va bo'sh joy (gap). Hammasini to'ldirib, bir martada tekshiriladi.
export function QuizBlock({ questions, onDone, startAt = 1 }) {
  const [ans, setAns] = useState({})
  const [checked, setChecked] = useState(false)
  const score = questions.filter((q, i) => isRight(q, ans[i])).length
  const filled = questions.every((q, i) => ans[i] !== undefined && ans[i] !== '')
  const set = (i, v) => !checked && setAns((a) => ({ ...a, [i]: v }))
  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-4">
        {questions.map((q, i) => {
          const ok = checked && isRight(q, ans[i])
          return (
            <li key={i} className={`rounded-2xl border p-4 flex flex-col gap-3 ${!checked ? 'border-line bg-white' : ok ? 'border-green-600 bg-green-50' : 'border-red-400 bg-red-50'}`}>
              <p className="font-semibold"><span className="text-muted mr-2">{startAt + i}.</span>{q.text}</p>
              {q.type === 'tfng' && (
                <div className="flex flex-wrap gap-2">
                  {['TRUE', 'FALSE', 'NOT GIVEN'].map((o) => <Opt key={o} label={o} sel={ans[i] === o} onClick={() => set(i, o)} disabled={checked} />)}
                </div>
              )}
              {q.type === 'mcq' && (
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((o, k) => <Opt key={k} label={`${'ABCD'[k]}  ${o}`} sel={ans[i] === k} onClick={() => set(i, k)} disabled={checked} />)}
                </div>
              )}
              {q.type === 'gap' && (
                <input aria-label={`${startAt + i}-savol javobi`} className="input max-w-xs" value={ans[i] || ''} disabled={checked} onChange={(e) => set(i, e.target.value)} autoComplete="off" spellCheck={false} />
              )}
              {checked && (
                <p className="text-[15px]">
                  <strong className={ok ? 'text-green-800' : 'text-red-800'}>{ok ? 'To‘g‘ri.' : `Javob: ${q.type === 'mcq' ? q.options[q.answer] : q.type === 'gap' ? q.accept[0] : q.answer}.`}</strong> <span className="text-ink/80">{q.explain}</span>
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        {!checked
          ? <button className="btn-dark" disabled={!filled} onClick={() => { setChecked(true); onDone?.(score, questions.length) }}><Icon name="check" />Tekshirish</button>
          : <>
              <span className="font-display text-2xl font-bold">{score} / {questions.length}</span>
              <button className="btn-ghost" onClick={() => { setAns({}); setChecked(false) }}>Qayta ishlash</button>
            </>}
        {!filled && !checked && <span className="text-sm text-muted">Barcha savollarga javob bering.</span>}
      </div>
    </div>
  )
}

function Opt({ label, sel, onClick, disabled }) {
  return <button type="button" onClick={onClick} disabled={disabled} aria-pressed={sel} className={`min-h-[44px] px-4 py-2 rounded-xl border-2 text-left font-semibold ${sel ? 'border-indigo bg-indigo-soft' : 'border-line bg-white hover:border-ink'} disabled:cursor-default`}>{label}</button>
}

export function History({ rows, kind }) {
  const list = rows.filter((r) => r.kind === kind)
  if (!list.length) return null
  return (
    <div className="card p-5 flex flex-col gap-2">
      <h3 className="font-bold">Natijalarim</h3>
      <ul className="flex flex-col divide-y divide-line">
        {list.slice(0, 8).map((r, i) => (
          <li key={i} className="py-2 flex justify-between gap-3 text-[15px]">
            <span>{r.label}</span>
            <span className="flex gap-3"><strong>{r.value}</strong><span className="text-muted">{new Date(r.at).toLocaleDateString('uz-UZ')}</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
}
