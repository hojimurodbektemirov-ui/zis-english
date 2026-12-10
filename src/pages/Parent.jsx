import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { useApp } from '../App.jsx'
import { Stat, Empty } from '../components/ui.jsx'

const DAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

export default function Parent() {
  const { toast } = useApp()
  const [kids, setKids] = useState([]); const [cid, setCid] = useState(null); const [rep, setRep] = useState(null); const [code, setCode] = useState('')
  async function load() { const k = await api.children(); setKids(k); if (k[0] && !cid) setCid(k[0].id) }
  useEffect(() => { load() }, []) // eslint-disable-line
  useEffect(() => { if (cid) api.childReport(cid).then(setRep) }, [cid])
  async function link(e) { e.preventDefault(); const r = await api.linkChild(code); toast(r.ok ? { ok: false, reason: `${r.name} bog‘landi` } : r); if (r.ok) { setCode(''); load() } }

  const v = useMemo(() => {
    if (!rep) return null
    const ws = E.weekStart(E.dayOf())
    const week = DAYS.map((d, i) => { const day = E.addDays(ws, i); const ls = rep.logs.filter((l) => E.dayOf(new Date(l.at)) === day); return { d, min: ls.length * 6, xp: ls.reduce((a, b) => a + b.xp, 0) } })
    const byTopic = {}; rep.logs.forEach((l) => { if (!l.topic) return; (byTopic[l.topic] = byTopic[l.topic] || []).push(Number(l.accuracy)) })
    const topics = Object.entries(byTopic).map(([t, a]) => ({ t, v: Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 100) })).sort((a, b) => b.v - a.v)
    const weekLogs = rep.logs.filter((l) => l.at >= ws)
    return { week, topics, minutes: week.reduce((a, b) => a + b.min, 0), avg: topics.length ? Math.round(topics.reduce((a, b) => a + b.v, 0) / topics.length) : 0, words: weekLogs.filter((l) => l.activity === 'vocab').length * 10 + weekLogs.filter((l) => l.activity === 'lesson').length * 4 }
  }, [rep])

  return (
    <div className="flex flex-col gap-6">
      <div><p className="eyebrow">Ota-ona paneli</p><h1 className="text-4xl font-bold">Farzandim</h1></div>
      {kids.length > 1 && <div className="flex gap-2">{kids.map((k) => <button key={k.id} onClick={() => setCid(k.id)} className={k.id === cid ? 'btn-dark h-11' : 'btn-ghost h-11'}>{k.fullName}</button>)}</div>}
      {!kids.length && <Empty title="Farzandingizni bog‘lang" text="Farzandingiz profilidagi 8 belgili ota-ona kodini kiriting." />}
      {rep && v && (
        <>
          <section className="bg-ink text-white rounded-[28px] p-7 flex flex-wrap gap-6 items-center">
            <span className="w-16 h-16 rounded-full bg-lime text-ink grid place-items-center font-display text-2xl font-bold">{rep.child.fullName.slice(0, 1)}</span>
            <div className="flex-[999_1_260px]"><h2 className="text-3xl font-bold">{rep.child.fullName}</h2><p className="text-[#C3C8D4]">{rep.child.grade}-sinf · Daraja {E.levelForXp(rep.child.xp)} · {E.TIERS[rep.child.leagueTier - 1].name} ligasi · zanjir {rep.child.streakCount} kun</p></div>
            <p className="text-sm text-[#C3C8D4]">Haftalik hisobot yakshanba kuni Telegram orqali ham keladi</p>
          </section>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr))]">
            <Stat label="Bu hafta" value={`${v.minutes} daq`} sub="taxminiy mashg‘ulot vaqti" />
            <Stat label="O‘zlashtirish" value={v.avg + '%'} />
            <Stat label="O‘rganilgan so‘zlar" value={v.words} sub="bu hafta" />
            <Stat label="Tangalar" value={rep.child.coins} />
          </div>
          <section className="card p-6">
            <h2 className="text-xl font-bold mb-4">Kunlik mashg‘ulot (daqiqa)</h2>
            <div className="grid grid-cols-7 gap-2 items-end h-[180px]">
              {v.week.map((d) => <div key={d.d} className="flex flex-col items-center justify-end gap-1.5 h-full"><span className="text-[13px] font-semibold">{d.min}</span><span className="w-full max-w-[52px] rounded-t-xl rounded-b" style={{ height: Math.max(4, Math.min(120, d.min * 3)) + 'px', background: d.min ? '#1D4ED8' : '#E4E6EC' }} /><span className="text-[13px] text-muted">{d.d}</span></div>)}
            </div>
          </section>
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
            <section className="card p-6 flex flex-col gap-2"><h2 className="text-xl font-bold mb-1">Yaxshi o‘zlashtirgan</h2>{v.topics.slice(0, 3).map((t) => <div key={t.t} className="flex justify-between"><span>{t.t}</span><strong className="text-[#1D4ED8]">{t.v}%</strong></div>)}</section>
            <section className="rounded-3xl p-6 bg-orange-50 border border-orange-200 flex flex-col gap-2"><h2 className="text-xl font-bold mb-1">E’tibor kerak</h2>{v.topics.slice(-2).reverse().map((t) => <div key={t.t} className="flex justify-between"><span>{t.t}</span><strong className="text-flame">{t.v}%</strong></div>)}<p className="text-sm text-orange-900">Bu mavzular bo‘yicha tizim qo‘shimcha mashq beradi.</p></section>
            <section className="card p-6 flex flex-col gap-2"><h2 className="text-xl font-bold mb-1">Uy vazifalari</h2>{rep.homework.length === 0 ? <p className="text-muted">Vazifa yo‘q.</p> : rep.homework.map((h) => <div key={h.id} className="flex justify-between gap-2"><span>{h.title}</span><span className={h.done ? 'text-green-700 font-semibold' : 'text-muted'}>{h.done ? `${h.done.score}%` : h.due}</span></div>)}</section>
          </div>
        </>
      )}
      <form onSubmit={link} className="card p-6 flex flex-wrap gap-3 items-end">
        <label className="flex flex-col gap-1.5 text-sm font-semibold flex-1 min-w-[200px]">Farzand kodi<input className="input uppercase tracking-widest font-bold" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="8 belgili kod" /></label>
        <button className="btn-dark">Bog‘lash</button>
      </form>
    </div>
  )
}
