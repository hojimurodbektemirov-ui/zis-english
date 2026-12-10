import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { Icon, Bar } from './ui.jsx'

const COLS = [['ielts', 'reading', 'Reading'], ['ielts', 'listening', 'Listening'], ['ielts', 'writing', 'Writing'], ['cefr', 'placement', 'CEFR']]
const val = (r) => (!r ? '—' : r.band != null ? r.band : r.level ? r.level : `${r.score}/${r.maxScore}`)
const pct = (r) => (r?.maxScore ? Math.round((r.score / r.maxScore) * 100) : null)
const tone = (r) => {
  const p = r?.band != null ? (r.band / 9) * 100 : pct(r)
  return p == null ? '' : p < 50 ? 'bg-[#FED7AA] text-[#7C2D12]' : p < 70 ? 'bg-[#FEF3C7] text-[#78350F]' : 'bg-[#DCFCE7] text-[#14532D]'
}

// O'qituvchi paneli: sinf o'quvchilarining IELTS / CEFR natijalari (Supabase: exam_results)
export default function ClassExamResults({ students }) {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(null) // student id
  const [essay, setEssay] = useState(null)
  const idKey = students.map((s) => s.id).join(',')
  useEffect(() => { setRows(null); api.examResultsFor(idKey ? idKey.split(',') : []).then(setRows).catch((e) => { setErr(e.message); setRows([]) }) }, [idKey])

  const table = useMemo(() => (rows || []).length === 0 ? [] : students.map((s) => {
    const mine = rows.filter((r) => r.userId === s.id)
    return { s, mine, last: COLS.map(([e, sec]) => mine.find((r) => r.exam === e && r.section === sec)) }
  }), [rows, students])
  const withAny = table.filter((t) => t.mine.length)

  return (
    <section className="card p-6 flex flex-col gap-4">
      <div><h2 className="text-2xl font-bold">IELTS va CEFR natijalari</h2><p className="text-sm text-muted">Har bir o‘quvchining oxirgi natijasi. Qatorni bosing — barcha urinishlar va Writing inshosi.</p></div>
      {err && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
      {rows === null ? <p className="text-muted">Yuklanmoqda…</p> : withAny.length === 0 ? <p className="text-muted">Bu sinfda hali IELTS/CEFR natijasi yo‘q.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm border-separate [border-spacing:0_4px]">
            <thead><tr className="text-muted text-left"><th className="px-2 font-semibold">O‘quvchi</th>{COLS.map(([, , l]) => <th key={l} className="px-2 font-semibold text-center">{l}</th>)}<th className="px-2 font-semibold text-center">Urinishlar</th></tr></thead>
            <tbody>
              {withAny.map(({ s, mine, last }) => (
                <FragmentRow key={s.id} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} s={s} mine={mine} last={last} onEssay={setEssay} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {essay && (
        <div role="dialog" aria-modal="true" aria-label="Writing inshosi" className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4" onClick={() => setEssay(null)}>
          <div className="card p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start gap-3"><div><p className="eyebrow">{essay.label} · {new Date(essay.at).toLocaleString('uz-UZ')}</p><h3 className="text-2xl font-bold">Taxminiy band: {essay.band}</h3></div><button className="w-10 h-10 rounded-full grid place-items-center hover:bg-paper" onClick={() => setEssay(null)} aria-label="Yopish"><Icon name="x" /></button></div>
            {essay.details?.prompt && <p className="bg-paper rounded-xl p-3 text-[15px]">{essay.details.prompt}</p>}
            {(essay.details?.criteria || []).map((c) => <div key={c.name} className="flex flex-col gap-1"><div className="flex justify-between text-sm"><span>{c.name}</span><strong>{c.score}</strong></div><Bar pct={(c.score / 9) * 100} h={5} color="#0F766E" /></div>)}
            <p className="whitespace-pre-wrap leading-relaxed border-t border-line pt-3">{essay.details?.text || 'Matn saqlanmagan.'}</p>
            <p className="text-[13px] text-muted">{essay.details?.words} so‘z</p>
          </div>
        </div>
      )}
    </section>
  )
}

function FragmentRow({ s, mine, last, open, onToggle, onEssay }) {
  return (
    <>
      <tr className="cursor-pointer hover:bg-paper" onClick={onToggle} aria-expanded={open}>
        <th scope="row" className="text-left font-semibold px-2 py-2 whitespace-nowrap"><Icon name="arrow" size={14} className={`inline mr-1.5 transition ${open ? 'rotate-90' : ''}`} />{s.fullName}</th>
        {last.map((r, k) => <td key={k} className={`text-center rounded-lg py-2 font-semibold ${tone(r)}`}>{val(r)}</td>)}
        <td className="text-center">{mine.length}</td>
      </tr>
      {open && (
        <tr><td colSpan={6} className="px-2 pb-3">
          <ul className="bg-paper rounded-xl divide-y divide-line">
            {mine.slice(0, 20).map((r) => (
              <li key={r.id} className="px-3 py-2 flex flex-wrap justify-between gap-2">
                <span>{r.label}</span>
                <span className="flex gap-3 items-center"><strong>{val(r)}</strong>{r.section === 'writing' && <button className="text-indigo font-semibold" onClick={() => onEssay(r)}>Inshoni ko‘rish</button>}<span className="text-muted">{new Date(r.at).toLocaleDateString('uz-UZ')}</span></span>
              </li>
            ))}
          </ul>
        </td></tr>
      )}
    </>
  )
}
