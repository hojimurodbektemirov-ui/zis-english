import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import { api, MODE } from '../lib/api.js'
import { mistakes, questionMistake, questionKey, herePath } from '../lib/mistakes.js'
import { explainMistake } from '../lib/explain.js'

// IELTS/CEFR natijalari — serverda (Supabase: exam_results), demo rejimda brauzerda
export function useExamResults(exam) {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | saving | saved | error
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    api.examResults(exam).then((r) => { if (alive) { setRows(r); setStatus('ready') } }).catch((e) => { if (alive) { setError(e.message); setStatus('error') } })
    return () => { alive = false }
  }, [exam])
  async function save(row) {
    setStatus('saving'); setError('')
    try { const saved = await api.saveExamResult({ exam, ...row }); setRows((r) => [saved, ...r]); setStatus('saved') }
    catch (e) { setError(e.message); setStatus('error') }
  }
  return { rows, save, status, error }
}

export function SaveStatus({ status, error }) {
  if (status === 'saving') return <p role="status" className="text-sm text-muted">Natija saqlanmoqda…</p>
  if (status === 'saved') return <p role="status" className="text-sm text-green-800 bg-green-50 rounded-xl px-3 py-2 self-start">✓ Natija saqlandi{MODE === 'supabase' ? ' (serverda — boshqa qurilmada ham ko‘rinadi)' : ' (demo rejim — brauzerda)'}.</p>
  if (status === 'error') return <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2 self-start">Natija saqlanmadi: {error}</p>
  return null
}

const resultValue = (r) => (r.band != null ? 'Band ' + r.band : r.level ? r.level : r.score != null ? `${r.score}/${r.maxScore}` : '—')

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start flex-wrap">
      {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)} className={`h-11 px-4 rounded-xl font-semibold ${value === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>)}
    </div>
  )
}

const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')
export const isRight = (q, a) => (q.type === 'gap' ? q.accept.includes(norm(a || '')) : a === q.answer)

// Savollar bloki: TRUE/FALSE/NOT GIVEN, YES/NO/NOT GIVEN, test (mcq) va bo'sh joy (gap). Hammasini to'ldirib, bir martada tekshiriladi.
// Boshqariladigan rejim (to'liq test): value / onChange / checked tashqaridan beriladi, hideSubmit — umumiy tugma tashqarida
// passage — matn yoki audio skripti ([[harf/kim, matn], …]): xato javobga dalil jumlani shundan topadi
function WhyWrong({ x }) {
  return (
    <dl className="rounded-xl bg-paper border border-red-200 p-3 flex flex-col gap-2 text-[15px]">
      <div><dt className="font-semibold">Nima adashtirdi</dt><dd>{x.trap}</dd></div>
      {x.evidence && <div><dt className="font-semibold">Matndagi joy</dt><dd className="italic">“{x.evidence}”</dd></div>}
      {x.next && <div><dt className="font-semibold">Keyingi safar</dt><dd>{x.next}</dd></div>}
    </dl>
  )
}

export function QuizBlock({ questions, onDone, startAt = 1, value, onChange, checked: extChecked, hideSubmit, passage }) {
  const [own, setAns] = useState({})
  const [ownChecked, setChecked] = useState(false)
  const ans = value ?? own
  const checked = extChecked ?? ownChecked
  const score = questions.filter((q, i) => isRight(q, ans[i])).length
  const filled = questions.every((q, i) => ans[i] !== undefined && ans[i] !== '')
  // tekshirilganda xatolar daftarga tushadi, to'g'ri ishlanganlari daftardan chiqadi
  const logged = useRef(false)
  useEffect(() => {
    if (!checked) { logged.current = false; return }
    if (logged.current) return
    logged.current = true
    const from = herePath()
    mistakes.remove(questions.filter((q, i) => isRight(q, ans[i])).map(questionKey))
    mistakes.add(questions.map((q, i) => (isRight(q, ans[i]) ? null : questionMistake(q, ans[i], from))))
  }, [checked]) // eslint-disable-line
  const set = (i, v) => { if (checked) return; if (onChange) onChange(i, v); else setAns((a) => ({ ...a, [i]: v })) }
  return (
    <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-4">
        {questions.map((q, i) => {
          const ok = checked && isRight(q, ans[i])
          return (
            <li key={i} className={`rounded-2xl border p-4 flex flex-col gap-3 ${!checked ? 'border-line bg-white' : ok ? 'border-green-600 bg-green-50' : 'border-red-400 bg-red-50'}`}>
              <p className="font-semibold"><span className="text-muted mr-2">{startAt + i}.</span>{q.text}</p>
              {(q.type === 'tfng' || q.type === 'ynng' || q.type === 'tf') && (
                <div className="flex flex-wrap gap-2">
                  {(q.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : q.type === 'tf' ? ['TRUE', 'FALSE'] : ['YES', 'NO', 'NOT GIVEN']).map((o) => <Opt key={o} label={o} sel={ans[i] === o} onClick={() => set(i, o)} disabled={checked} />)}
                </div>
              )}
              {q.type === 'mcq' && (
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((o, k) => <Opt key={k} label={`${'ABCDEFGH'[k]}  ${o}`} sel={ans[i] === k} onClick={() => set(i, k)} disabled={checked} />)}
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
              {checked && !ok && <WhyWrong x={explainMistake(q, ans[i], passage)} />}
            </li>
          )
        })}
      </ol>
      {!hideSubmit && <div className="flex flex-wrap items-center gap-3">
        {!checked
          ? <button className="btn-dark" disabled={!filled} onClick={() => { setChecked(true); onDone?.(score, questions.length, questions.map((q, i) => ans[i] ?? null)) }}><Icon name="check" />Tekshirish</button>
          : <>
              <span className="font-display text-2xl font-bold">{score} / {questions.length}</span>
              <button className="btn-ghost" onClick={() => { setAns({}); setChecked(false) }}>Qayta ishlash</button>
            </>}
        {!filled && !checked && <span className="text-sm text-muted">Barcha savollarga javob bering.</span>}
      </div>}
    </div>
  )
}

function Opt({ label, sel, onClick, disabled }) {
  return <button type="button" onClick={onClick} disabled={disabled} aria-pressed={sel} className={`min-h-[44px] px-4 py-2 rounded-xl border-2 text-left font-semibold ${sel ? 'border-indigo bg-indigo-soft' : 'border-line bg-white hover:border-ink'} disabled:cursor-default`}>{label}</button>
}

export function History({ rows }) {
  if (!rows.length) return null
  return (
    <div className="card p-5 flex flex-col gap-2">
      <h3 className="font-bold">Natijalarim</h3>
      <ul className="flex flex-col divide-y divide-line">
        {rows.slice(0, 10).map((r) => (
          <li key={r.id} className="py-2 flex justify-between gap-3 text-[15px]">
            <span>{r.label}</span>
            <span className="flex gap-3 shrink-0"><strong>{resultValue(r)}</strong><span className="text-muted">{new Date(r.at).toLocaleDateString('uz-UZ')}</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ───────── Imtihon vaqti (deadline) va qat'iy mock rejimi ─────────

// Teskari sanoq: running bo'lganda totalSec dan 0 gacha; 0 da onEnd bir marta chaqiriladi
export function useCountdown(totalSec, running, onEnd) {
  const [left, setLeft] = useState(totalSec)
  const end = useRef(onEnd); end.current = onEnd
  useEffect(() => {
    if (!running || !totalSec) return
    const t0 = Date.now(); setLeft(totalSec)
    const t = setInterval(() => {
      const l = totalSec - Math.floor((Date.now() - t0) / 1000)
      setLeft(Math.max(0, l))
      if (l <= 0) { clearInterval(t); end.current() }
    }, 250)
    return () => clearInterval(t)
  }, [running, totalSec])
  return left
}

// Qat'iy rejim: to'liq ekran; boshqa oyna/ilovaga o'tish yoki to'liq ekrandan chiqish — test yakunlanadi.
// Brauzer boshqa saytga o'tishni to'liq taqiqlay olmaydi, shuning uchun chiqib ketish aniqlanib, test darhol yopiladi.
export function useStrictExam(active, onViolation) {
  const cb = useRef(onViolation); cb.current = onViolation
  useEffect(() => {
    if (!active) return
    let alive = true, fired = false
    const fire = (why) => { if (!alive || fired) return; fired = true; cb.current(why) }
    const el = document.documentElement
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
    const vis = () => { if (document.hidden) fire('Boshqa oyna yoki ilovaga o‘tildi') }
    const fs = () => { if (!document.fullscreenElement) fire('To‘liq ekran rejimidan chiqildi') }
    const blur = () => setTimeout(() => { if (!document.hasFocus()) fire('Imtihon oynasidan chiqildi') }, 300)
    const block = (e) => e.preventDefault()
    const unload = (e) => { e.preventDefault(); e.returnValue = '' }
    document.addEventListener('visibilitychange', vis)
    document.addEventListener('fullscreenchange', fs)
    window.addEventListener('blur', blur)
    window.addEventListener('beforeunload', unload)
    const blocked = ['copy', 'cut', 'paste', 'contextmenu']
    blocked.forEach((t) => document.addEventListener(t, block))
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', vis)
      document.removeEventListener('fullscreenchange', fs)
      window.removeEventListener('blur', blur)
      window.removeEventListener('beforeunload', unload)
      blocked.forEach((t) => document.removeEventListener(t, block))
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {})
    }
  }, [active])
}

export const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function TimerBadge({ left, total }) {
  const low = left <= Math.min(300, total * 0.15)
  return (
    <span role="timer" aria-label={`Qolgan vaqt ${fmtTime(left)}`} className={`inline-flex items-center gap-2 h-11 px-4 rounded-2xl font-display text-2xl font-bold tabular-nums ${low ? 'bg-red-100 text-red-700' : 'bg-white border border-line'}`}>
      <Icon name="clock" size={20} />{fmtTime(left)}
    </span>
  )
}

export function StrictBadge() {
  return <span className="chip h-9 bg-red-50 text-red-800"><Icon name="lock" size={15} />Qat’iy rejim: oynadan chiqsangiz test yakunlanadi</span>
}

// Ikki bosqichli tasdiq (confirm() oynasi qat'iy rejimni buzmasligi uchun)
export function ConfirmButton({ children, confirmText = 'Rostdan yakunlaysizmi? Yana bosing', onConfirm, className = 'btn-dark', disabled }) {
  const [ask, setAsk] = useState(false)
  useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t) }, [ask])
  return <button disabled={disabled} className={ask ? 'btn h-12 bg-red-700 text-white' : className} onClick={() => (ask ? (setAsk(false), onConfirm()) : setAsk(true))}>{ask ? confirmText : children}</button>
}

// Boshlashdan oldingi sozlamalar: ixtiyoriy deadline va qat'iy rejim
export function ExamSetup({ title, children, minutes, setMinutes, choices = [10, 15, 20, 30, 40, 60], strict, setStrict, onStart, startLabel = 'Boshlash', disabled }) {
  return (
    <div className="card p-6 sm:p-8 flex flex-col gap-5 max-w-2xl">
      <h3 className="text-2xl font-bold">{title}</h3>
      {children}
      <fieldset className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
        <legend className="sr-only">Imtihon sozlamalari</legend>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" className="mt-1 w-5 h-5 accent-indigo" checked={minutes > 0} onChange={(e) => setMinutes(e.target.checked ? (choices.includes(20) ? 20 : choices[0]) : 0)} />
          <span className="flex-1"><span className="font-semibold block">Deadline — vaqt chegarasi</span><span className="text-sm text-muted">Vaqt tugashi bilan test avtomatik yakunlanadi va baholanadi.</span></span>
          {minutes > 0 && (
            <select aria-label="Daqiqalar" value={minutes} onChange={(e) => setMinutes(+e.target.value)} className="input h-10 w-auto">
              {choices.map((m) => <option key={m} value={m}>{m} daqiqa</option>)}
            </select>
          )}
        </label>
        {setStrict && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" className="mt-1 w-5 h-5 accent-indigo" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            <span className="flex-1"><span className="font-semibold block">Qat’iy mock rejimi — haqiqiy imtihon muhiti</span><span className="text-sm text-muted">Sahifa to‘liq ekranga o‘tadi. Boshqa sayt, oyna yoki ilovaga o‘tsangiz yoki to‘liq ekrandan chiqsangiz, test shu zahoti yakunlanadi va ishlagan javoblaringiz baholanadi. Nusxa olish, joylash va lug‘at ochiq emas.</span></span>
          </label>
        )}
      </fieldset>
      <button className="btn-dark self-start" onClick={onStart} disabled={disabled}><Icon name="clock" />{startLabel}</button>
    </div>
  )
}

export function ViolationNote({ why }) {
  if (!why) return null
  return <p role="alert" className="text-[15px] font-semibold text-red-800 bg-red-50 rounded-2xl px-4 py-3">Test avtomatik yakunlandi: {why}.</p>
}
