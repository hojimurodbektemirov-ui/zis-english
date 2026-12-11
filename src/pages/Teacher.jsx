import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { useApp } from '../App.jsx'
import { Icon, Stat, Bar, Empty } from '../components/ui.jsx'
import ClassExamResults from '../components/ClassExamResults.jsx'
import StaffXp from '../components/StaffXp.jsx'

const cellStyle = (v) => v == null ? 'bg-paper text-gray-500' : v < 50 ? 'bg-[#C2410C] text-white' : v < 70 ? 'bg-[#FED7AA] text-[#7C2D12]' : v < 85 ? 'bg-[#BFDBFE] text-[#1E3A8A]' : 'bg-[#1D4ED8] text-white'

export default function Teacher() {
  const { user, toast, refresh } = useApp()
  const [classes, setClasses] = useState([]); const [cid, setCid] = useState(null); const [data, setData] = useState(null)
  const [newCls, setNewCls] = useState({ name: '', grade: 7 }); const [hw, setHw] = useState({ title: '', topic: 'Vocabulary', due: E.addDays(E.dayOf(), 3) })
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

  async function createClass(e) { e.preventDefault(); const c = await api.createClass(newCls); setNewCls({ name: '', grade: 7 }); await loadClasses(); setCid(c.id); toast({ ok: false, reason: `${c.name} yaratildi. Kod: ${c.joinCode}` }) }
  // Ustozlik XP si serverda yoziladi; profilni yangilab, qancha XP qo'shilganini ko'rsatamiz
  async function gained(before) { const u = await refresh(); return Math.max(0, (u?.xp || 0) - (before || 0)) }
  async function addHw(e, auto) { e?.preventDefault(); const h = auto || hw; const before = user.xp; await api.createHomework({ classId: cid, ...h }); await loadData(); const xp = await gained(before); toast({ ok: false, reason: xp ? `Vazifa yuborildi · +${xp} XP` : 'Vazifa yuborildi' }) }
  async function decide(id, ok) { const before = user.xp; await api.decidePurchase(id, ok); await loadData(); const xp = await gained(before); if (xp) toast({ ok: false, reason: `So‘rov ko‘rib chiqildi · +${xp} XP` }) }

  const cls = classes.find((c) => c.id === cid)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">O‘qituvchi paneli</p><h1 className="text-4xl font-bold">{cls ? `${cls.name} sinf` : 'Sinflarim'}</h1>{cls && <p className="text-muted mt-1">Qo‘shilish kodi: <strong className="tracking-widest text-ink">{cls.joinCode}</strong></p>}</div>
        <div role="group" aria-label="Sinf" className="flex gap-2 flex-wrap">{classes.map((c) => <button key={c.id} onClick={() => setCid(c.id)} className={c.id === cid ? 'btn-dark h-11' : 'btn-ghost h-11'}>{c.name} <span className="opacity-60 text-sm">{c.students}</span></button>)}</div>
      </div>
      {user.role === 'teacher' && <StaffXp />}

      {!classes.length && <Empty title="Hali sinf yo‘q" text="Birinchi sinfingizni yarating va o‘quvchilarga qo‘shilish kodini bering." />}

      {view && (
        <>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
            <Stat label="O‘rtacha o‘zlashtirish" value={view.avg + '%'} sub="barcha mavzular" />
            <Stat label="Bugun faol" value={view.active} sub={`${view.grid.length} o‘quvchidan`} />
            <Stat label="Yordam kerak" value={view.risk} sub="o‘rtachasi 50% dan past" tone="text-flame" />
            <Stat label="Tasdiq kutmoqda" value={data.pending.length} sub="do‘kon kuponlari" />
          </div>

          <section className="card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap justify-between items-end gap-3">
              <div><h2 className="text-2xl font-bold">Mavzular bo‘yicha o‘zlashtirish</h2><p className="text-sm text-muted">Har katak — o‘quvchining mavzu bo‘yicha o‘rtacha natijasi (%)</p></div>
              <div className="flex gap-3 text-[12px] flex-wrap">{[['bg-[#C2410C]', '<50'], ['bg-[#FED7AA]', '50–69'], ['bg-[#BFDBFE]', '70–84'], ['bg-[#1D4ED8]', '85+']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className={`w-3.5 h-3.5 rounded ${c}`} />{l}</span>)}</div>
            </div>
            {view.grid.length === 0 ? <p className="text-muted">Sinfda hali o‘quvchi yo‘q. Kodni ulashing.</p> : (
              <div className="overflow-x-auto">
                <table className="border-separate [border-spacing:4px] text-sm min-w-[700px] w-full">
                  <thead><tr><th scope="col" className="text-left text-muted font-semibold px-2">O‘quvchi</th>{view.topics.map((t) => <th scope="col" key={t} className="text-muted font-semibold text-[13px] px-1">{t}</th>)}<th scope="col" className="text-muted font-semibold">O‘rtacha</th></tr></thead>
                  <tbody>{view.grid.map((g) => (
                    <tr key={g.s.id}><th scope="row" className="text-left font-semibold px-2 whitespace-nowrap">{g.s.fullName}{g.s.activeToday && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-green-600" title="bugun faol" />}</th>
                      {g.cells.map((v, k) => <td key={k} className={`text-center rounded-lg py-2.5 font-semibold ${cellStyle(v)}`}>{v ?? '—'}</td>)}
                      <td className="text-center font-display font-bold">{g.avg ?? '—'}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>

          <ClassExamResults students={view.grid.map((g) => g.s)} />

          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr))]">
            <section className="card p-6 flex flex-col gap-3">
              <h2 className="text-xl font-bold">Kuchsiz mavzular</h2>
              <p className="text-sm text-muted">Tizim avtomatik aniqladi — bir bosishda maqsadli vazifa</p>
              {view.weak.map((w) => {
                const sent = data.homework.some((h) => h.auto && h.topic === w.t && h.due >= E.dayOf())
                return (
                  <div key={w.t} className="border border-line rounded-2xl p-4 flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[160px]"><strong>{w.t}</strong><p className="text-sm text-muted">Sinf o‘rtachasi {w.avg}% · {w.low} o‘quvchi 50% dan past</p><Bar pct={w.avg} color={w.avg < 50 ? '#C2410C' : '#4338CA'} h={6} /></div>
                    <button disabled={sent} onClick={() => addHw(null, { title: `${w.t} — maqsadli mashq`, topic: w.t, due: E.addDays(E.dayOf(), 2), auto: true })} className={sent ? 'btn h-11 bg-blue-100 text-blue-900 disabled:opacity-100' : 'btn-dark h-11'}>{sent ? 'Yuborilgan' : 'Avto vazifa yaratish'}</button>
                  </div>
                )
              })}
            </section>
            <section className="card p-6 flex flex-col gap-3">
              <h2 className="text-xl font-bold">Uy vazifalari</h2>
              <form onSubmit={addHw} className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                <label className="sr-only" htmlFor="hwt">Vazifa nomi</label><input id="hwt" className="input" placeholder="Vazifa nomi" required value={hw.title} onChange={(e) => setHw({ ...hw, title: e.target.value })} />
                <label className="sr-only" htmlFor="hwd">Muddat</label><input id="hwd" className="input" type="date" value={hw.due} onChange={(e) => setHw({ ...hw, due: e.target.value })} />
                <button className="btn-indigo"><Icon name="plus" />Berish</button>
              </form>
              {data.homework.length === 0 ? <p className="text-muted">Vazifa yo‘q.</p> : [...data.homework].reverse().map((h) => {
                const n = data.submissions.filter((s) => s.homeworkId === h.id).length; const total = view.grid.length || 1
                return <div key={h.id} className="py-2 border-b border-line flex flex-col gap-1.5"><div className="flex justify-between gap-2 flex-wrap"><strong className="text-[15px]">{h.title}{h.auto && <span className="chip bg-blue-50 text-blue-900 ml-2 text-[11px]">avto</span>}</strong><span className="text-sm text-muted">{h.due}</span></div><div className="flex items-center gap-2"><div className="flex-1"><Bar pct={(n / total) * 100} h={6} /></div><span className="text-sm font-semibold">{n}/{total}</span></div></div>
              })}
            </section>
          </div>

          {data.pending.length > 0 && (
            <section className="card p-6 flex flex-col gap-3">
              <h2 className="text-xl font-bold">Kuponlarni tasdiqlash</h2>
              {data.pending.map((p) => <div key={p.id} className="flex flex-wrap items-center gap-3 border border-line rounded-2xl p-4"><span className="flex-1 min-w-[200px]"><strong>{p.studentName}</strong> — {E.SHOP.find((s) => s.id === p.itemId)?.name}</span><button onClick={() => decide(p.id, false)} className="btn-ghost h-11">Rad etish</button><button onClick={() => decide(p.id, true)} className="btn-dark h-11">Tasdiqlash</button></div>)}
            </section>
          )}
        </>
      )}

      <form onSubmit={createClass} className="card p-6 flex flex-wrap gap-3 items-end">
        <h2 className="w-full text-xl font-bold">Yangi sinf</h2>
        <label className="flex flex-col gap-1.5 text-sm font-semibold flex-1 min-w-[160px]">Nomi<input className="input" required placeholder="masalan, 6-B" value={newCls.name} onChange={(e) => setNewCls({ ...newCls, name: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Sinf<select className="input" value={newCls.grade} onChange={(e) => setNewCls({ ...newCls, grade: e.target.value })}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
        <button className="btn-dark">Yaratish</button>
      </form>
    </div>
  )
}
