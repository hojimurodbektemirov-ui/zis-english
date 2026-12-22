import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { useApp } from '../App.jsx'
import { Icon, Tile, Bar } from '../components/ui.jsx'
import ClassExamResults from '../components/ClassExamResults.jsx'
import StaffXp from '../components/StaffXp.jsx'

// Natija rangi: partalar, jadval va kuchsiz mavzularda bir xil (teacher.css)
const level = (v) => v == null ? 'tp-l0' : v < 50 ? 'tp-l1' : v < 70 ? 'tp-l2' : v < 85 ? 'tp-l3' : 'tp-l4'
const Scale = () => [['tp-l1', '50 dan past'], ['tp-l2', '50–69'], ['tp-l3', '70–84'], ['tp-l4', '85+']].map(([c, l]) => <span key={l}><i className={c} />{l}</span>)

export default function Teacher() {
  const { user, toast, refresh } = useApp()
  const [classes, setClasses] = useState(null); const [cid, setCid] = useState(null); const [data, setData] = useState(null)
  const [newCls, setNewCls] = useState({ name: '', grade: 7 }); const [hw, setHw] = useState({ title: '', topic: 'Vocabulary', due: E.addDays(E.dayOf(), 3) })
  const [adding, setAdding] = useState(false); const [pick, setPick] = useState(null)
  async function loadClasses() { const c = await api.teacherClasses(); setClasses(c); if (!cid && c[0]) setCid(c[0].id) }
  useEffect(() => { loadClasses() }, []) // eslint-disable-line
  async function loadData() { if (cid) setData(await api.classData(cid)) }
  useEffect(() => { loadData() }, [cid]) // eslint-disable-line

  const view = useMemo(() => {
    if (!data) return null
    const topics = [...new Set(data.logs.map((l) => l.topic).filter(Boolean))].sort()
    const grid = data.students.filter((s) => s.role === 'student').map((s) => {
      const cells = topics.map((t) => { const ls = data.logs.filter((l) => l.userId === s.id && l.topic === t); return ls.length ? Math.round((ls.reduce((a, b) => a + Number(b.accuracy), 0) / ls.length) * 100) : null })
      const vals = cells.filter((v) => v != null)
      return { s, cells, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null }
    })
    const weak = topics.map((t, k) => { const vals = grid.map((g) => g.cells[k]).filter((v) => v != null); return { t, avg: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 100, low: vals.filter((v) => v < 50).length } }).sort((a, b) => a.avg - b.avg).slice(0, 3)
    const allAvg = grid.filter((g) => g.avg != null)
    return { topics, grid, weak, avg: allAvg.length ? Math.round(allAvg.reduce((a, b) => a + b.avg, 0) / allAvg.length) : 0, risk: grid.filter((g) => g.avg != null && g.avg < 50).length, active: data.students.filter((s) => s.activeToday).length }
  }, [data])

  async function createClass(e) { e.preventDefault(); const c = await api.createClass(newCls); setNewCls({ name: '', grade: 7 }); await loadClasses(); setCid(c.id); setAdding(false); toast({ ok: false, reason: `${c.name} yaratildi. Kod: ${c.joinCode}` }) }
  // Ustozlik XP si serverda yoziladi; profilni yangilab, qancha XP qo'shilganini ko'rsatamiz
  async function gained(before) { const u = await refresh(); return Math.max(0, (u?.xp || 0) - (before || 0)) }
  async function addHw(e, auto) { e?.preventDefault(); const h = auto || hw; const before = user.xp; await api.createHomework({ classId: cid, ...h }); await loadData(); const xp = await gained(before); toast({ ok: false, reason: xp ? `Vazifa yuborildi · +${xp} XP` : 'Vazifa yuborildi' }) }
  async function decide(id, ok) { const before = user.xp; await api.decidePurchase(id, ok); await loadData(); const xp = await gained(before); if (xp) toast({ ok: false, reason: `So‘rov ko‘rib chiqildi · +${xp} XP` }) }

  async function copyCode() {
    try { await navigator.clipboard.writeText(cls.joinCode); toast({ ok: false, reason: `Kod nusxalandi: ${cls.joinCode}` }) } catch (e) { toast({ ok: false, reason: `Nusxalab bo‘lmadi. Kod: ${cls.joinCode}` }) }
  }
  function showRow(id) { setPick(id); document.getElementById('row-' + id)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }

  const cls = classes?.find((c) => c.id === cid)
  const newForm = (
    <form onSubmit={createClass} className="tp-new">
      <label>Sinf nomi<input className="input text-ink" required placeholder="masalan, 6-B" value={newCls.name} onChange={(e) => setNewCls({ ...newCls, name: e.target.value })} /></label>
      <label>Sinf<select className="input text-ink" value={newCls.grade} onChange={(e) => setNewCls({ ...newCls, grade: e.target.value })}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
      <button className="btn-lime">Yaratish</button>
    </form>
  )
  return (
    <div className="flex flex-col gap-6">
      <section className="tp-board" aria-label="Sinf">
        {classes?.length > 0 && (
          <div className="tp-tabs" role="group" aria-label="Sinflarim">
            {classes.map((c) => <button key={c.id} aria-pressed={c.id === cid} onClick={() => { setCid(c.id); setPick(null) }} className="tp-tab">{c.name}<small>{c.students}</small></button>)}
            <button className="tp-tab is-new" aria-expanded={adding} onClick={() => setAdding((x) => !x)}><Icon name={adding ? 'x' : 'plus'} size={18} />{adding ? 'Yopish' : 'Yangi sinf'}</button>
          </div>
        )}
        {adding && classes?.length > 0 && newForm}
        <div className="tp-room">
          <div className="flex flex-col items-start gap-5 min-w-0">
            {cls ? (
              <>
                <h1 className="tp-name w-full" title={cls.name}>{cls.name}</h1>
                <button className="tp-code" onClick={copyCode}><span><small>Qo‘shilish kodi, bosib nusxalang</small><strong>{cls.joinCode}</strong></span><Icon name="cards" /></button>
              </>
            ) : classes && (
              <>
                <h1 className="tp-name is-text">Birinchi sinfingizni oching</h1>
                <p className="text-[17px] leading-relaxed max-w-md">Sinf nomini yozing. Har bir o‘quvchi kod bilan qo‘shilganda shu yerda o‘z partasiga o‘tiradi.</p>
                <div className="w-full">{newForm}</div>
              </>
            )}
          </div>
          <div className="flex flex-col gap-5 min-w-0">
            <div className={`tp-desks ${view?.grid.length ? '' : 'is-empty'}`}>
              {view?.grid.map((g, i) => (
                <button key={g.s.id} style={{ animationDelay: Math.min(i, 30) * 25 + 'ms' }} onClick={() => showRow(g.s.id)} className={`tp-desk ${g.s.activeToday ? 'is-on' : ''}`}
                  aria-label={`${g.s.fullName}: ${g.avg == null ? 'natija yo‘q' : `o‘rtacha ${g.avg}%`}${g.s.activeToday ? ', bugun faol' : ''}`}>
                  <span className={level(g.avg)}><b>{g.s.fullName}</b><strong>{g.avg ?? '—'}</strong></span>
                </button>
              ))}
              {classes && !view?.grid.length && Array.from({ length: 12 }, (_, i) => <div key={i} className="tp-desk is-free" aria-hidden="true"><span /></div>)}
            </div>
            {view?.grid.length > 0 && <div className="tp-key"><Scale /><span><i className="is-chair" />bugun faol</span></div>}
            {view && !view.grid.length && <p className="font-semibold">Partalar hali bo‘sh. Kodni o‘quvchilarga bering.</p>}
          </div>
        </div>
      </section>

      {classes && !classes.length && (
        <ol className="tp-tiles is-3" aria-label="Qanday boshlanadi">
          <Tile as="li" c="sun" icon="users" label="1-qadam" value="Sinf oching" sub="Nomi va sinf raqami yetarli." />
          <Tile as="li" c="coral" icon="cards" label="2-qadam" value="Kodni bering" sub="O‘quvchi kodni bosh sahifasida kiritadi." />
          <Tile as="li" c="blue" icon="pen" label="3-qadam" value="Vazifa yuboring" sub="Natijalar shu panelda ko‘rinadi." />
        </ol>
      )}

      {view && (
        <div className="tp-tiles">
          <Tile c="sun" icon="target" label="O‘rtacha o‘zlashtirish" value={view.avg + '%'} sub="barcha mavzular" />
          <Tile c="blue" icon="bolt" label="Bugun faol" value={view.active} sub={`${view.grid.length} o‘quvchidan`} />
          <Tile c="coral" icon="shield" label="Yordam kerak" value={view.risk} sub="o‘rtachasi 50% dan past" />
          <Tile c="violet" icon="bag" label="Tasdiq kutmoqda" value={data.pending.length} sub="do‘kon kuponlari" />
        </div>
      )}

      {user.role === 'teacher' && <StaffXp vivid />}

      {view && (
        <>
          <section className="card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap justify-between items-end gap-3">
              <div><h2 className="text-2xl font-bold">Mavzular bo‘yicha o‘zlashtirish</h2><p className="text-sm text-muted">Har katak — o‘quvchining mavzu bo‘yicha o‘rtacha natijasi (%)</p></div>
              <div className="tp-key"><Scale /></div>
            </div>
            {view.grid.length === 0 ? <p className="text-muted">Sinfda hali o‘quvchi yo‘q. Kodni ulashing.</p> : (
              <div className="overflow-x-auto">
                <table className="border-separate [border-spacing:4px] text-sm min-w-[700px] w-full">
                  <thead><tr><th scope="col" className="text-left text-muted font-semibold px-2">O‘quvchi</th>{view.topics.map((t) => <th scope="col" key={t} className="text-muted font-semibold text-[13px] px-1">{t}</th>)}<th scope="col" className="text-muted font-semibold">O‘rtacha</th></tr></thead>
                  <tbody>{view.grid.map((g) => (
                    <tr key={g.s.id} id={'row-' + g.s.id} className={`tp-tr ${pick === g.s.id ? 'is-pick' : ''}`}><th scope="row" className="text-left font-semibold px-2 whitespace-nowrap">{g.s.fullName}{g.s.activeToday && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-green-600" title="bugun faol" />}</th>
                      {g.cells.map((v, k) => <td key={k} className={`text-center rounded-lg py-2.5 font-semibold ${level(v)}`}>{v ?? '—'}</td>)}
                      <td className="text-center font-display font-bold">{g.avg ?? '—'}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>

          <ClassExamResults students={view.grid.map((g) => g.s)} />

          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr))]">
            <section className="tp-soft flex flex-col gap-3" style={{ '--c': 'var(--tp-coral)' }}>
              <h2 className="text-2xl font-bold">Kuchsiz mavzular</h2>
              <p className="text-sm">Sinf eng ko‘p qiynalayotgan mavzular. Bir bosishda shu mavzudan vazifa yuboring.</p>
              {!view.weak.length && <p className="font-semibold">O‘quvchilar mashq bajargach, mavzular shu yerda chiqadi.</p>}
              {view.weak.map((w) => {
                const sent = data.homework.some((h) => h.auto && h.topic === w.t && h.due >= E.dayOf())
                return (
                  <div key={w.t} className="tp-row">
                    <span className={`tp-pct ${level(w.avg)}`}>{w.avg}%</span>
                    <div className="flex-1 min-w-[130px]"><strong>{w.t}</strong><p className="text-sm text-muted">{w.low} o‘quvchi 50% dan past</p></div>
                    <button disabled={sent} onClick={() => addHw(null, { title: `${w.t} — maqsadli mashq`, topic: w.t, due: E.addDays(E.dayOf(), 2), auto: true })} className={sent ? 'btn h-11 bg-blue-100 text-blue-900 disabled:opacity-100' : 'btn-dark h-11'}>{sent ? 'Yuborilgan' : 'Vazifa yuborish'}</button>
                  </div>
                )
              })}
            </section>
            <section className="tp-soft flex flex-col gap-3" style={{ '--c': 'var(--tp-violet)' }}>
              <h2 className="text-2xl font-bold">Uy vazifalari</h2>
              <form onSubmit={addHw} className="grid gap-2 grid-cols-[minmax(0,1fr)_auto] [&>#hwt]:col-span-2">
                <label className="sr-only" htmlFor="hwt">Vazifa nomi</label><input id="hwt" className="input" placeholder="Vazifa nomi" required value={hw.title} onChange={(e) => setHw({ ...hw, title: e.target.value })} />
                <label className="sr-only" htmlFor="hwd">Muddat</label><input id="hwd" className="input" type="date" value={hw.due} onChange={(e) => setHw({ ...hw, due: e.target.value })} />
                <button className="btn-indigo"><Icon name="plus" />Berish</button>
              </form>
              {data.homework.length === 0 ? <p className="text-muted">Vazifa yo‘q.</p> : [...data.homework].reverse().map((h) => {
                const n = data.submissions.filter((s) => s.homeworkId === h.id).length; const total = view.grid.length || 1
                return <div key={h.id} className="tp-row !flex-col !items-stretch !gap-1.5"><div className="flex justify-between gap-2 flex-wrap"><strong className="text-[15px]">{h.title}{h.auto && <span className="chip bg-blue-50 text-blue-900 ml-2 text-[11px]">avto</span>}</strong><span className="text-sm text-muted">{h.due}</span></div><div className="flex items-center gap-2"><div className="flex-1"><Bar pct={(n / total) * 100} h={6} /></div><span className="text-sm font-semibold">{n}/{total}</span></div></div>
              })}
            </section>
          </div>

          {data.pending.length > 0 && (
            <section className="tp-soft flex flex-col gap-3" style={{ '--c': 'var(--tp-sun)' }}>
              <h2 className="text-2xl font-bold">Kuponlarni tasdiqlash</h2>
              {data.pending.map((p) => <div key={p.id} className="tp-row"><span className="flex-1 min-w-[200px]"><strong>{p.studentName}</strong> — {E.SHOP.find((s) => s.id === p.itemId)?.name}</span><button onClick={() => decide(p.id, false)} className="btn-ghost h-11">Rad etish</button><button onClick={() => decide(p.id, true)} className="btn-dark h-11">Tasdiqlash</button></div>)}
            </section>
          )}
        </>
      )}
    </div>
  )
}
