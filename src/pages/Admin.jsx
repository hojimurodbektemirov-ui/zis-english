import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, MODE } from '../lib/api.js'
import { useApp } from '../App.jsx'
import { Icon, Stat } from '../components/ui.jsx'
import TtsGenerator from '../components/TtsGenerator.jsx'
import StaffXp from '../components/StaffXp.jsx'

const ROLES = [['student', 'O‘quvchi'], ['teacher', 'O‘qituvchi'], ['parent', 'Ota-ona'], ['admin', 'Admin']]
const EMPTY = { fullName: '', login: '', password: '', role: 'student', grade: 7, classId: '' }

export default function Admin() {
  const { user, toast } = useApp()
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [classes, setClasses] = useState([])
  const [q, setQ] = useState(''); const [role, setRole] = useState('all')
  const [f, setF] = useState(EMPTY); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [pwFor, setPwFor] = useState(null); const [newPw, setNewPw] = useState('')
  const [ed, setEd] = useState(null); const [edErr, setEdErr] = useState('')

  async function load() { setStats(await api.stats()); setUsers(await api.allUsers()); setClasses(await api.allClasses()) }
  useEffect(() => { load() }, [])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function create(e) {
    e.preventDefault(); setBusy(true); setErr('')
    try { await api.adminCreateUser(f); toast({ ok: false, reason: `${f.fullName} uchun hisob ochildi. Login: ${f.login.toLowerCase()}` }); setF(EMPTY); load() }
    catch (e2) { setErr(e2.message) } finally { setBusy(false) }
  }
  async function change(id, r) { await api.setRole(id, r); load() }
  async function savePw(e) { e.preventDefault(); try { await api.adminSetPassword(pwFor.id, newPw); toast({ ok: false, reason: `${pwFor.fullName}: parol yangilandi` }); setPwFor(null); setNewPw('') } catch (e2) { toast({ ok: false, reason: e2.message }) } }
  const loginOf = (u) => u.login || (u.email || '').split('@')[0]
  function openEdit(u) { setEdErr(''); setEd({ id: u.id, role: u.role, fullName: u.fullName, login: loginOf(u), oldLogin: loginOf(u), grade: u.grade || 7, classId: u.classId || '' }) }
  async function saveEdit(e) {
    e.preventDefault(); setEdErr('')
    try { await api.adminUpdateUser(ed.id, ed); toast({ ok: false, reason: `${ed.fullName}: ma’lumotlar saqlandi` }); setEd(null); load() }
    catch (e2) { setEdErr(e2.message); load() }
  }
  const className = (id) => classes.find((c) => c.id === id)?.name
  async function remove(u) { if (!confirm(`${u.fullName} (${u.login || u.email}) hisobi va barcha natijalari butunlay o‘chiriladi. Qaytarib bo‘lmaydi. Davom etasizmi?`)) return; try { await api.adminDeleteUser(u.id); load() } catch (e2) { toast({ ok: false, reason: e2.message }) } }

  const list = users.filter((u) => (role === 'all' || u.role === role) && (u.fullName + ' ' + (u.login || u.email || '')).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="flex flex-col gap-6">
      <div><p className="eyebrow">Admin · {MODE === 'supabase' ? 'Supabase' : 'Demo rejim'}</p><h1 className="text-4xl font-bold">Boshqaruv</h1></div>
      <StaffXp />
      {stats && (
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]">
          <Stat label="Foydalanuvchilar" value={stats.users} />
          <Stat label="O‘quvchilar" value={stats.students} />
          <Stat label="Bugun faol" value={stats.activeToday} />
          <Stat label="Bajarilgan faoliyat" value={stats.lessons} />
          <Stat label="Tasdiq kutmoqda" value={stats.pending} />
          <Link to="/app/stats" className="card p-5 flex flex-col justify-between gap-2 bg-indigo text-white border-indigo hover:brightness-110 transition"><Icon name="pulse" /><span className="font-bold">To‘liq statistika →</span></Link>
        </div>
      )}

      <form onSubmit={create} className="card p-6 flex flex-col gap-4">
        <div><h2 className="text-2xl font-bold">Yangi hisob</h2><p className="text-sm text-muted">Login va parolni foydalanuvchiga o‘zingiz bering. Login: lotin harflari, raqam, . _ -</p></div>
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Ism familiya<input className="input" required value={f.fullName} onChange={set('fullName')} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Login<input className="input" required value={f.login} onChange={set('login')} autoCapitalize="none" spellCheck={false} autoComplete="off" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Parol<input className="input" required type="password" minLength={6} value={f.password} onChange={set('password')} autoComplete="new-password" /></label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Rol<select className="input" value={f.role} onChange={set('role')}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {f.role === 'student' && <>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Sinf<select className="input" value={f.grade} onChange={set('grade')}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}-sinf</option>)}</select></label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Guruh (ixtiyoriy)<select className="input" value={f.classId} onChange={set('classId')}><option value="">— yo‘q —</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          </>}
        </div>
        {err && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
        <button className="btn-dark self-start" disabled={busy}><Icon name="plus" />Hisob ochish</button>
      </form>

      <section className="card p-6 flex flex-col gap-4">
        <div className="flex flex-wrap gap-3 items-end justify-between">
          <h2 className="text-2xl font-bold">Foydalanuvchilar</h2>
          <div className="flex gap-2 flex-wrap">
            <label className="sr-only" htmlFor="uq">Qidirish</label><input id="uq" className="input h-11 w-56" placeholder="Ism yoki login" value={q} onChange={(e) => setQ(e.target.value)} />
            <label className="sr-only" htmlFor="ur">Rol</label><select id="ur" className="input h-11 w-auto" value={role} onChange={(e) => setRole(e.target.value)}><option value="all">Barcha rollar</option>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[15px] min-w-[760px]">
            <thead><tr className="text-left text-muted text-sm"><th className="py-2">Ism</th><th>Login</th><th>Sinf</th><th>XP</th><th>Rol</th><th className="text-right">Amallar</th></tr></thead>
            <tbody>{list.slice(0, 300).map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="py-2.5 font-semibold">{u.fullName}</td>
                <td className="text-muted">{u.login || (u.email || '').split('@')[0]}</td>
                <td>{u.grade || '—'}{u.classId && className(u.classId) ? <span className="text-muted text-sm"> · {className(u.classId)}</span> : ''}</td><td>{u.xp}</td>
                <td><label className="sr-only" htmlFor={'r' + u.id}>Rol</label><select id={'r' + u.id} disabled={u.id === user.id} className="input h-10 w-auto" value={u.role} onChange={(e) => change(u.id, e.target.value)}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td>
                <td className="text-right whitespace-nowrap">
                  <button onClick={() => openEdit(u)} className="btn-ghost h-10 px-3 text-sm mr-1" aria-label={`${u.fullName}: tahrirlash`}>Tahrirlash</button>
                  <button onClick={() => { setPwFor(u); setNewPw('') }} className="btn-ghost h-10 px-3 text-sm">Parol</button>
                  {u.id !== user.id && <button onClick={() => remove(u)} className="btn h-10 px-3 text-sm text-red-700 hover:bg-red-50 ml-1">O‘chirish</button>}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      {ed && (
        <div role="dialog" aria-modal="true" aria-labelledby="edh" className="fixed inset-0 z-40 bg-black/40 grid place-items-center p-4" onClick={() => setEd(null)} onKeyDown={(e) => e.key === 'Escape' && setEd(null)}>
          <form onSubmit={saveEdit} onClick={(e) => e.stopPropagation()} className="card p-6 w-full max-w-[480px] flex flex-col gap-4">
            <h2 id="edh" className="text-xl font-bold">Tahrirlash — {ed.oldLogin}</h2>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Ism familiya<input className="input" required autoFocus value={ed.fullName} onChange={(e) => setEd({ ...ed, fullName: e.target.value })} /></label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Login<input className="input" required value={ed.login} onChange={(e) => setEd({ ...ed, login: e.target.value })} autoCapitalize="none" spellCheck={false} autoComplete="off" /><span className="font-normal text-muted">O‘zgartirsangiz, foydalanuvchi yangi login bilan kiradi (parol o‘zgarmaydi).</span></label>
            {ed.role === 'student' && <>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Sinf<select className="input" value={ed.grade} onChange={(e) => { const g = +e.target.value; const c = classes.find((x) => x.id === ed.classId); setEd({ ...ed, grade: g, classId: c && c.grade !== g ? '' : ed.classId }) }}>{Array.from({ length: 11 }, (_, i) => <option key={i} value={i + 1}>{i + 1}-sinf</option>)}</select></label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Guruh<select className="input" value={ed.classId} onChange={(e) => { const c = classes.find((x) => x.id === e.target.value); setEd({ ...ed, classId: e.target.value, grade: c ? c.grade : ed.grade }) }}><option value="">— yo‘q —</option>{[...classes].sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.grade}-sinf)</option>)}</select><span className="font-normal text-muted">Guruh tanlansa, sinf avtomatik shu guruhnikiga o‘tadi. XP va natijalar saqlanib qoladi.</span></label>
            </>}
            {edErr && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-3 py-2">{edErr}</p>}
            <div className="flex gap-2 justify-end"><button type="button" className="btn-ghost" onClick={() => setEd(null)}>Bekor qilish</button><button className="btn-dark">Saqlash</button></div>
          </form>
        </div>
      )}
      {pwFor && (
        <div role="dialog" aria-modal="true" aria-labelledby="pwh" className="fixed inset-0 z-40 bg-black/40 grid place-items-center p-4" onClick={() => setPwFor(null)}>
          <form onSubmit={savePw} onClick={(e) => e.stopPropagation()} className="card p-6 w-full max-w-[400px] flex flex-col gap-4">
            <h2 id="pwh" className="text-xl font-bold">Yangi parol — {pwFor.fullName}</h2>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">Parol<input className="input" type="password" minLength={6} required autoFocus value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" /></label>
            <div className="flex gap-2 justify-end"><button type="button" className="btn-ghost" onClick={() => setPwFor(null)}>Bekor qilish</button><button className="btn-dark">Saqlash</button></div>
          </form>
        </div>
      )}
      <TtsGenerator />
    </div>
  )
}
