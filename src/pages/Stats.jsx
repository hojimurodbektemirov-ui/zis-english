// Admin → Statistika: kim qachon kirdi, nima bilan shug'ullandi (grafiklar, jadval, jonli lenta)
import { useEffect, useMemo, useState } from 'react'
import { api, MODE } from '../lib/api.js'
import * as E from '../lib/engine.js'
import * as S from '../lib/stats.js'
import { Icon, UserAvatar } from '../components/ui.jsx'
import { ColumnChart, HBars, Heatmap, Sparkline, fmt } from '../components/Charts.jsx'

const PERIODS = [[7, '7 kun'], [30, '30 kun'], [90, '90 kun']]
const METRICS = [
  ['active', 'Faol foydalanuvchilar', 'kishi'],
  ['logins', 'Kirishlar', 'marta'],
  ['activities', 'Faoliyatlar', 'ta'],
  ['xp', 'XP', 'XP'],
]
const ROLE_FILTER = [['all', 'Barcha rollar'], ['student', 'O‘quvchilar'], ['teacher', 'Ustozlar'], ['admin', 'Adminlar'], ['parent', 'Ota-onalar']]
const FEED_FILTER = [['all', 'Hammasi'], ['login', 'Kirishlar'], ['activity', 'Darslar va mashqlar'], ['exam', 'Imtihonlar']]
const COLS = [
  ['fullName', 'Foydalanuvchi'], ['lastSeen', 'Oxirgi faollik'], ['logins', 'Kirish'], ['activeDays', 'Faol kun'],
  ['activities', 'Faoliyat'], ['lessons', 'Dars'], ['xp', 'XP'],
]

export default function Stats() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [classes, setClasses] = useState([])
  const [stamp, setStamp] = useState(null)

  async function load(d = days) {
    setBusy(true); setErr('')
    try { setData(await api.adminStats(d)); setStamp(new Date()) } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  useEffect(() => { load(days) }, [days])
  useEffect(() => { api.allClasses().then(setClasses).catch(() => {}) }, [])

  const users = data?.users || []
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const className = (id) => classes.find((c) => c.id === id)?.name

  function downloadCsv() {
    const blob = new Blob([S.toCsv(users, classes)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `zis-statistika-${data.from}_${data.to}.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin · {MODE === 'supabase' ? 'Supabase' : 'Demo rejim'}</p>
          <h1 className="text-4xl font-bold">Statistika</h1>
          <p className="text-muted mt-1">{data ? `${S.shortDay(data.from)} — ${S.shortDay(data.to)} · Toshkent vaqti` : 'Kim qachon kirdi va nima bilan shug‘ullandi'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label="Davr" className="flex p-1 rounded-2xl bg-white border border-line">
            {PERIODS.map(([v, l]) => (
              <button key={v} role="radio" aria-checked={days === v} onClick={() => setDays(v)} className={`h-10 px-4 rounded-xl text-[14px] font-semibold transition ${days === v ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>
            ))}
          </div>
          <button onClick={() => load()} disabled={busy} className="btn-ghost h-12 w-12 px-0" aria-label="Yangilash" title={stamp ? `Yangilandi: ${S.ago(stamp)}` : 'Yangilash'}><Icon name="refresh" className={busy ? 'animate-spin' : ''} /></button>
          <button onClick={downloadCsv} disabled={!data} className="btn-ghost"><Icon name="download" />CSV yuklash</button>
        </div>
      </div>

      {err && (
        <div role="alert" className="card p-6 flex gap-4 items-start border-amber-300">
          <span className="w-11 h-11 shrink-0 rounded-2xl bg-amber-100 text-amber-900 grid place-items-center"><Icon name="settings" /></span>
          <div><h2 className="text-xl font-bold">Statistika hali yoqilmagan</h2><p className="text-muted mt-1">{err}</p>
            <p className="text-sm text-muted mt-2">Supabase → SQL Editor → <code>supabase/repair_and_update.sql</code> faylini to‘liq joylab, Run bosing. Keyin shu sahifani yangilang.</p></div>
        </div>
      )}

      {!data && !err && <Skeleton />}
      {data && <>
        <Kpis data={data} />
        <DailyCard data={data} />
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-act">
            <div><h2 id="h-act" className="text-xl font-bold">Nima bilan shug‘ullanishdi</h2><p className="text-sm text-muted">Faoliyat turi bo‘yicha soni va yig‘ilgan XP</p></div>
            <HBars rows={data.byActivity.map((a) => ({ key: a.activity, label: a.label, value: a.n, note: a.xp ? `${fmt(a.xp)} XP` : '' }))} unit="ta" />
          </section>
          <GradeCard users={users} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <HeatCard data={data} />
          <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-dev">
            <div><h2 id="h-dev" className="text-xl font-bold">Qaysi qurilmadan</h2><p className="text-sm text-muted">Kirgan foydalanuvchilar soni</p></div>
            <HBars rows={data.byDevice.map((d) => ({ key: d.device, label: d.label, value: d.n }))} unit="kishi" empty="Kirishlar jurnali endi yozila boshlaydi" />
          </section>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <TopCard users={users} className={className} />
          <IdleCard users={users} className={className} />
        </div>
        <UsersTable users={users} classes={classes} className={className} daysN={data.daysN} />
        <Feed recent={data.recent} byId={byId} />
      </>}
    </div>
  )
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]">{Array.from({ length: 6 }, (_, i) => <div key={i} className="card h-[118px]" />)}</div>
      <div className="card h-[340px]" />
      <div className="grid gap-6 lg:grid-cols-2"><div className="card h-[260px]" /><div className="card h-[260px]" /></div>
    </div>
  )
}

function Delta({ cur, prev }) {
  const d = S.delta(cur, prev)
  if (d == null) return <span className="text-[13px] text-muted">avvalgi davr: 0</span>
  const up = d > 0; const same = d === 0
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] font-semibold ${same ? 'text-muted' : up ? 'text-green-700' : 'text-red-700'}`}>
      {same ? '=' : up ? '↑' : '↓'} {Math.abs(d)}% <span className="font-normal text-muted">avvalgi davrga nisbatan</span>
    </span>
  )
}

function Kpis({ data }) {
  const t = data.totals; const p = data.prev
  const today = data.days[data.days.length - 1] || { active: 0 }
  const tiles = [
    ['users', 'Faol foydalanuvchilar', t.active, `${t.users} tadan`, <Delta key="d" cur={t.active} prev={p.active} />],
    ['door', 'Tizimga kirishlar', t.logins, null, <Delta key="d" cur={t.logins} prev={p.logins} />],
    ['book', 'Faoliyatlar', t.activities, `${fmt(t.lessons)} tasi dars`, <Delta key="d" cur={t.activities} prev={p.activities} />],
    ['bolt', 'Yig‘ilgan XP', t.xp, null, <Delta key="d" cur={t.xp} prev={p.xp} />],
    ['target', 'Bajarilgan kvestlar', t.quests, 'kunlik kvest to‘plami'],
    ['flame', 'Bugun faol', today.active, `${fmt(today.activities)} ta faoliyat`],
  ]
  return (
    <div className="grid gap-3 grid-cols-2 sm:[grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]">
      {tiles.map(([icon, label, value, sub, extra]) => (
        <div key={label} className="card p-5 flex flex-col gap-1.5">
          <span className="flex items-center gap-2 text-sm text-muted"><span className="w-7 h-7 rounded-lg bg-indigo-soft text-indigo grid place-items-center"><Icon name={icon} size={16} /></span>{label}</span>
          <span className="font-display text-3xl font-bold tabular-nums">{fmt(value)}</span>
          {sub && <span className="text-[13px] text-muted">{sub}</span>}
          {extra}
        </div>
      ))}
    </div>
  )
}

function DailyCard({ data }) {
  const [m, setM] = useState('active')
  const [table, setTable] = useState(false)
  const meta = METRICS.find((x) => x[0] === m)
  const chart = data.days.map((d) => ({
    key: d.day, label: S.shortDay(d.day) + ', ' + S.WEEKDAYS[S.dowHour(new Date(d.day + 'T12:00:00+05:00')).dow], short: S.shortDay(d.day), value: d[m],
    tip: [['Faol', fmt(d.active)], ['Kirishlar', fmt(d.logins)], ['Faoliyatlar', fmt(d.activities)], ['XP', fmt(d.xp)]],
  }))
  const best = data.days.reduce((b, d) => (d[m] > (b?.[m] ?? -1) ? d : b), null)
  const avg = data.days.length ? data.days.reduce((s, d) => s + d[m], 0) / data.days.length : 0
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="h-daily">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 id="h-daily" className="text-xl font-bold">Kunlik faollik</h2>
          <p className="text-sm text-muted">O‘rtacha {fmt(avg)} {meta[2]} kuniga{best && best[m] > 0 ? ` · eng yuqori: ${S.shortDay(best.day)} (${fmt(best[m])})` : ''}</p></div>
        <div className="flex flex-wrap gap-2">
          <div role="tablist" aria-label="Ko‘rsatkich" className="flex flex-wrap gap-1">
            {METRICS.map(([k, l]) => <button key={k} role="tab" aria-selected={m === k} onClick={() => setM(k)} className={`chip h-9 px-3 text-[13px] border ${m === k ? 'bg-indigo text-white border-indigo' : 'bg-white border-line text-muted hover:text-ink'}`}>{l}</button>)}
          </div>
          <button onClick={() => setTable(!table)} className="chip h-9 px-3 text-[13px] border border-line bg-white text-muted hover:text-ink" aria-pressed={table}>{table ? 'Grafik' : 'Jadval'}</button>
        </div>
      </div>
      {table ? (
        <div className="overflow-x-auto max-h-[320px]">
          <table className="w-full text-[14px] tabular-nums">
            <thead className="sticky top-0 bg-white"><tr className="text-left text-muted"><th className="py-2">Kun</th><th className="text-right">Faol</th><th className="text-right">Kirish</th><th className="text-right">Faoliyat</th><th className="text-right">XP</th></tr></thead>
            <tbody>{[...data.days].reverse().map((d) => <tr key={d.day} className="border-t border-line"><td className="py-1.5">{S.shortDay(d.day)}</td><td className="text-right">{fmt(d.active)}</td><td className="text-right">{fmt(d.logins)}</td><td className="text-right">{fmt(d.activities)}</td><td className="text-right">{fmt(d.xp)}</td></tr>)}</tbody>
          </table>
        </div>
      ) : <ColumnChart data={chart} unit={meta[2]} ariaLabel={`${meta[1]} kunlar bo‘yicha`} />}
    </section>
  )
}

function GradeCard({ users }) {
  const rows = useMemo(() => {
    const g = {}
    for (const u of users) if (u.role === 'student') { const k = u.grade || 0; g[k] = g[k] || { all: 0, active: 0, xp: 0 }; g[k].all++; if (u.activeDays > 0) g[k].active++; g[k].xp += u.xp }
    return Object.entries(g).sort((a, b) => +a[0] - +b[0]).map(([k, v]) => ({ key: k, label: +k ? `${k}-sinf` : 'Sinfsiz', value: v.active, note: `${v.all} tadan · ${fmt(v.xp)} XP` }))
  }, [users])
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-grade">
      <div><h2 id="h-grade" className="text-xl font-bold">Sinflar bo‘yicha</h2><p className="text-sm text-muted">Davr ichida faol bo‘lgan o‘quvchilar</p></div>
      <HBars rows={rows} unit="faol" empty="O‘quvchilar yo‘q" />
    </section>
  )
}

function HeatCard({ data }) {
  let best = null
  data.heat.forEach((row, d) => row.forEach((v, h) => { if (v > 0 && (!best || v > best.v)) best = { d, h, v } }))
  const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba']
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-heat">
      <div><h2 id="h-heat" className="text-xl font-bold">Qachon kirishadi</h2>
        <p className="text-sm text-muted">{best ? `Eng gavjum vaqt: ${DAYS[best.d]}, ${String(best.h).padStart(2, '0')}:00–${String(best.h + 1).padStart(2, '0')}:00` : 'Hali ma’lumot yo‘q'}</p></div>
      <Heatmap grid={data.heat} rows={S.WEEKDAYS} unit="foydalanuvchi" />
    </section>
  )
}

function Person({ u, className, sub }) {
  return (
    <span className="flex items-center gap-3 min-w-0">
      <UserAvatar u={u} size={36} />
      <span className="min-w-0">
        <span className="block font-semibold truncate">{u.fullName}</span>
        <span className="block text-[13px] text-muted truncate">{sub ?? [u.login, E.ROLE_LABEL[u.role], u.grade && `${u.grade}-sinf`, className(u.classId)].filter(Boolean).join(' · ')}</span>
      </span>
    </span>
  )
}

function TopCard({ users, className }) {
  const top = users.filter((u) => u.xp > 0 || u.activities > 0).sort((a, b) => b.xp - a.xp || b.activities - a.activities).slice(0, 5)
  const medal = ['bg-sun text-ink', 'bg-[#CBD5E1] text-[#0B1020]', 'bg-[#FED7AA] text-ink']
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-top">
      <div><h2 id="h-top" className="text-xl font-bold">Eng faollar</h2><p className="text-sm text-muted">Davr ichida eng ko‘p XP yig‘ganlar</p></div>
      {!top.length ? <p className="text-sm text-muted py-6 text-center">Hali hech kim XP yig‘magan</p> : (
        <ol className="flex flex-col divide-y divide-line">
          {top.map((u, i) => (
            <li key={u.id} className="flex items-center gap-3 py-2.5">
              <span className={`w-7 h-7 shrink-0 rounded-full grid place-items-center text-[13px] font-bold ${medal[i] || 'bg-paper text-muted'}`}>{i + 1}</span>
              <span className="flex-1 min-w-0"><Person u={u} className={className} /></span>
              <span className="text-right tabular-nums"><b>{fmt(u.xp)}</b> <span className="text-muted text-sm">XP</span><span className="block text-[12px] text-muted">{u.activities} faoliyat</span></span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function IdleCard({ users, className }) {
  const now = Date.now()
  const idle = users.filter((u) => u.role === 'student' && (!u.lastSeen || now - new Date(u.lastSeen) > 7 * 864e5))
    .sort((a, b) => (a.lastSeen || '').localeCompare(b.lastSeen || ''))
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-idle">
      <div className="flex items-start justify-between gap-3">
        <div><h2 id="h-idle" className="text-xl font-bold">E’tibor kerak</h2><p className="text-sm text-muted">7 kundan beri kirmagan o‘quvchilar</p></div>
        <span className={`chip ${idle.length ? 'bg-amber-100 text-amber-900' : 'bg-green-100 text-green-800'}`}>{idle.length ? `${idle.length} kishi` : 'Hammasi faol'}</span>
      </div>
      {!idle.length ? <p className="text-sm text-muted py-6 text-center">Barcha o‘quvchilar so‘nggi 7 kunda kirgan.</p> : (
        <ul className="flex flex-col divide-y divide-line max-h-[300px] overflow-y-auto pr-1">
          {idle.slice(0, 50).map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-2.5">
              <span className="flex-1 min-w-0"><Person u={u} className={className} /></span>
              <span className="text-[13px] text-muted whitespace-nowrap">{u.lastSeen ? S.ago(u.lastSeen) : 'hech qachon'}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function UsersTable({ users, classes, className, daysN }) {
  const [q, setQ] = useState(''); const [role, setRole] = useState('student'); const [cls, setCls] = useState('')
  const [sort, setSort] = useState(['xp', -1]); const [open, setOpen] = useState(null); const [limit, setLimit] = useState(50)
  const list = useMemo(() => {
    const ql = q.trim().toLowerCase()
    const xs = users.filter((u) => (role === 'all' || u.role === role) && (!cls || u.classId === cls) && (!ql || `${u.fullName} ${u.login || ''}`.toLowerCase().includes(ql)))
    const [k, dir] = sort
    return xs.sort((a, b) => {
      const va = a[k] ?? ''; const vb = b[k] ?? ''
      return (typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb))) * dir
    })
  }, [users, q, role, cls, sort])
  const by = (k) => setSort(([sk, d]) => [k, sk === k ? -d : k === 'fullName' ? 1 : -1])
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-users">
      <div className="flex flex-wrap gap-3 items-end justify-between">
        <div><h2 id="h-users" className="text-xl font-bold">Har bir foydalanuvchi</h2><p className="text-sm text-muted">Qatorni bosing — to‘liq tarix ochiladi</p></div>
        <div className="flex gap-2 flex-wrap">
          <label className="relative"><span className="sr-only">Qidirish</span><Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input className="input h-11 w-56 pl-10" placeholder="Ism yoki login" value={q} onChange={(e) => { setQ(e.target.value); setLimit(50) }} /></label>
          <label><span className="sr-only">Rol</span><select className="input h-11 w-auto" value={role} onChange={(e) => setRole(e.target.value)}>{ROLE_FILTER.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label><span className="sr-only">Guruh</span><select className="input h-11 w-auto" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">Barcha guruhlar</option>{[...classes].sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[15px] min-w-[860px]">
          <thead><tr className="text-left text-muted text-[13px]">
            {COLS.map(([k, l]) => (
              <th key={k} scope="col" aria-sort={sort[0] === k ? (sort[1] > 0 ? 'ascending' : 'descending') : 'none'} className={`py-2 font-semibold ${k === 'fullName' || k === 'lastSeen' ? '' : 'text-right'}`}>
                <button onClick={() => by(k)} className="inline-flex items-center gap-1 hover:text-ink">{l}{sort[0] === k && <span aria-hidden="true">{sort[1] > 0 ? '▲' : '▼'}</span>}</button>
              </th>
            ))}
            <th scope="col" className="py-2 font-semibold pl-4">XP, {daysN} kun</th>
          </tr></thead>
          <tbody>
            {list.slice(0, limit).map((u) => (
              <tr key={u.id} className="border-t border-line hover:bg-paper cursor-pointer" onClick={() => setOpen(u)}>
                <td className="py-2.5 pr-3 max-w-[280px]"><button className="text-left w-full min-w-0" onClick={(e) => { e.stopPropagation(); setOpen(u) }} aria-label={`${u.fullName}: batafsil`}><Person u={u} className={className} /></button></td>
                <td className="whitespace-nowrap"><LastSeen at={u.lastSeen} /></td>
                <td className="text-right tabular-nums">{u.logins}</td>
                <td className="text-right tabular-nums">{u.activeDays}<span className="text-muted text-[13px]">/{daysN}</span></td>
                <td className="text-right tabular-nums">{u.activities}</td>
                <td className="text-right tabular-nums">{u.lessons}</td>
                <td className="text-right tabular-nums font-semibold">{fmt(u.xp)}</td>
                <td className="pl-4"><Sparkline values={u.spark} /></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="py-8 text-center text-muted">Hech kim topilmadi</td></tr>}
          </tbody>
        </table>
      </div>
      {list.length > limit && <button className="btn-ghost self-center" onClick={() => setLimit(limit + 100)}>Yana ko‘rsatish ({list.length - limit})</button>}
      {open && <UserDrawer u={open} className={className} daysN={daysN} onClose={() => setOpen(null)} />}
    </section>
  )
}

function LastSeen({ at }) {
  if (!at) return <span className="text-muted">hech qachon</span>
  const h = (Date.now() - new Date(at)) / 36e5
  const dot = h < 1 ? 'bg-green-500' : h < 24 ? 'bg-lime' : h < 24 * 7 ? 'bg-amber-400' : 'bg-red-400'
  const word = h < 1 ? 'Onlayn yaqinda' : h < 24 ? 'Bugun / kecha' : h < 168 ? 'Shu hafta' : 'Uzoq vaqt'
  return <span className="inline-flex items-center gap-2" title={word}><span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden="true" />{S.ago(at)}</span>
}

function UserDrawer({ u, className, daysN, onClose }) {
  const [items, setItems] = useState(null); const [err, setErr] = useState('')
  useEffect(() => { api.userTimeline(u.id).then(setItems).catch((e) => setErr(e.message)) }, [u.id])
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  const groups = useMemo(() => {
    const g = []
    for (const e of items || []) { const d = E.dayOf(new Date(e.at)); const last = g[g.length - 1]; if (last && last.day === d) last.items.push(e); else g.push({ day: d, items: [e] }) }
    return g
  }, [items])
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ud-h" className="fixed inset-0 z-40 bg-black/40 flex justify-end" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="bg-white w-full max-w-[520px] h-full overflow-y-auto p-6 flex flex-col gap-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0"><UserAvatar u={u} size={52} /><div className="min-w-0"><h2 id="ud-h" className="text-2xl font-bold truncate">{u.fullName}</h2><p className="text-sm text-muted truncate">{[u.login, E.ROLE_LABEL[u.role], u.grade && `${u.grade}-sinf`, className(u.classId)].filter(Boolean).join(' · ')}</p></div></div>
          <button onClick={onClose} autoFocus className="w-10 h-10 shrink-0 rounded-full grid place-items-center hover:bg-paper" aria-label="Yopish"><Icon name="x" /></button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[['Kirish', u.logins], ['Faol kun', `${u.activeDays}/${daysN}`], ['Faoliyat', u.activities], ['Dars', u.lessons], ['XP (davr)', fmt(u.xp)], ['Jami XP', fmt(u.xpTotal)]].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-paper p-3"><p className="font-display text-xl font-bold tabular-nums">{v}</p><p className="text-[12px] text-muted">{l}</p></div>
          ))}
        </div>
        <div className="rounded-2xl border border-line p-4"><p className="text-sm font-semibold mb-2">Kunlik XP · {daysN} kun</p><Sparkline values={u.spark} w={440} h={64} /></div>
        <div className="flex items-center gap-3 text-sm text-muted"><span>Zanjir: <b className="text-ink">{u.streak} kun</b></span>·<span>Daraja: <b className="text-ink">{u.level}</b></span>·<span>Oxirgi: <b className="text-ink">{S.ago(u.lastSeen)}</b></span></div>
        <div className="flex flex-col gap-4">
          <h3 className="text-lg font-bold">Tarix</h3>
          {err && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
          {!items && !err && <p className="text-sm text-muted">Yuklanmoqda…</p>}
          {items && !items.length && <p className="text-sm text-muted">Hali hech qanday harakat yo‘q.</p>}
          {groups.map((g) => (
            <div key={g.day}>
              <p className="eyebrow mb-2">{g.day === E.dayOf() ? 'Bugun' : S.shortDay(g.day)} · {g.items.length} ta</p>
              <ul className="flex flex-col gap-1">{g.items.map((e, i) => <EventRow key={i} e={e} time />)}</ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

const TONE = { login: 'bg-indigo-soft text-indigo', visit: 'bg-paper text-muted', activity: 'bg-green-100 text-green-800', exam: 'bg-amber-100 text-amber-900' }
const hhmm = (at) => new Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(at))

function EventRow({ e, who, time }) {
  const d = S.describeEvent(e)
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className={`w-8 h-8 shrink-0 rounded-xl grid place-items-center ${TONE[d.tone]}`}><Icon name={d.icon} size={16} /></span>
      <span className="flex-1 min-w-0">
        <span className="block text-[14px] truncate">{who && <b>{who} </b>}<span className={who ? 'text-muted' : 'font-semibold'}>{who ? d.title.toLowerCase() : d.title}</span></span>
        {d.sub && <span className="block text-[13px] text-muted truncate">{d.sub}</span>}
      </span>
      <span className="text-[13px] text-muted whitespace-nowrap tabular-nums">{time ? hhmm(e.at) : S.ago(e.at)}</span>
    </li>
  )
}

function Feed({ recent, byId }) {
  const [f, setF] = useState('all'); const [limit, setLimit] = useState(20)
  const list = recent.filter((e) => f === 'all' || (f === 'login' ? e.type === 'login' || e.type === 'visit' : e.type === f))
  return (
    <section className="card p-6 flex flex-col gap-4" aria-labelledby="h-feed">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 id="h-feed" className="text-xl font-bold">So‘nggi harakatlar</h2><p className="text-sm text-muted">Kim, qachon va nima qildi</p></div>
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Harakat turi">
          {FEED_FILTER.map(([k, l]) => <button key={k} role="tab" aria-selected={f === k} onClick={() => { setF(k); setLimit(20) }} className={`chip h-9 px-3 text-[13px] border ${f === k ? 'bg-ink text-white border-ink' : 'bg-white border-line text-muted hover:text-ink'}`}>{l}</button>)}
        </div>
      </div>
      {!list.length ? <p className="text-sm text-muted py-6 text-center">Bu davrda harakat yo‘q</p> : (
        <ul className="flex flex-col divide-y divide-line">
          {list.slice(0, limit).map((e, i) => <EventRow key={i} e={e} who={byId[e.userId]?.fullName || 'O‘chirilgan foydalanuvchi'} />)}
        </ul>
      )}
      {list.length > limit && <button className="btn-ghost self-center" onClick={() => setLimit(limit + 50)}>Yana ko‘rsatish</button>}
    </section>
  )
}
