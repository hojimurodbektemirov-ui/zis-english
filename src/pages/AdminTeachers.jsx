import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { parseTeacherList, MAX_TEACHERS } from '../lib/teachers.js'
import { Icon } from '../components/ui.jsx'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// Login kartochkalari: alohida oynada ochiladi va chop etiladi (sahifadagi menyu va tugmalar qog'ozga chiqmaydi)
function printCards(rows) {
  const w = window.open('', '_blank')
  if (!w) return false
  w.document.write(`<!doctype html><html lang="uz"><meta charset="utf-8"><title>ZIS English — ustozlar loginlari</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#0b1020}.g{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.c{border:1.5px dashed #94a3b8;border-radius:12px;padding:14px 16px;break-inside:avoid}.n{font-weight:700;font-size:17px;margin-bottom:8px}
.r{font-size:15px;margin:3px 0}.r b{font-family:ui-monospace,monospace;font-size:16px}.s{color:#475569;font-size:13px;margin-top:8px}</style>
<div class="g">${rows.map((r) => `<div class="c"><div class="n">${esc(r.fullName)}</div><div class="r">Login: <b>${esc(r.login)}</b></div><div class="r">Parol: <b>${esc(r.password)}</b></div><div class="s">zis-english.uz → Kirish</div></div>`).join('')}</div>
<script>window.onload=()=>window.print()</script></html>`)
  w.document.close()
  return true
}

export default function AdminTeachers() {
  const [users, setUsers] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState([]) // shu safar ochilganlar: kartochka uchun parol faqat shu yerda bor
  const [fails, setFails] = useState([])
  const parsed = useMemo(() => parseTeacherList(text), [text])
  const load = () => api.allUsers().then(setUsers)
  useEffect(() => { load() }, [])
  const teachers = users.filter((u) => u.role === 'teacher').sort((a, b) => (b.xp || 0) - (a.xp || 0))

  async function createAll() {
    setBusy(true); setFails([])
    const ok = [], bad = []
    for (const r of parsed.rows) {
      try { await api.adminCreateUser({ ...r, role: 'teacher' }); ok.push(r) } catch (e) { bad.push({ ...r, reason: e.message }) }
    }
    setDone((d) => [...d, ...ok]); setFails(bad)
    // ochilmaganlar va xato qatorlar maydonda qoladi — tuzatib, qayta bosish mumkin
    const lines = text.split(/\r?\n/)
    setText([...bad.map((r) => `${r.fullName}\t${r.login}\t${r.password}`), ...parsed.errors.filter((e) => e.line).map((e) => lines[e.line - 1])].join('\n'))
    setBusy(false); load()
  }

  return (
    <div className="flex flex-col gap-6">
      <div><p className="eyebrow">Admin</p><h1 className="text-4xl font-bold">Ustozlar</h1>
        <p className="text-muted mt-1">Ustozlarga 1–11-sinflarning barcha darslari ochiq. Ularning XP va natijalari o‘quvchilarga ko‘rinmaydi, faqat sizga.</p></div>

      <section className="card p-6 flex flex-col gap-4" aria-labelledby="bulk-h">
        <div><h2 id="bulk-h" className="text-2xl font-bold">Ro‘yxat bilan qo‘shish</h2>
          <p className="text-sm text-muted">Har qatorda: <strong>Ism Familiya · login · parol</strong>. Jadvaldan (Excel, Word) nusxa olib joylashtirsangiz bo‘ladi, sarlavha qatori o‘tkazib yuboriladi. Bir martada {MAX_TEACHERS} tagacha.</p></div>
        <label htmlFor="bulk-t" className="sr-only">Ustozlar ro‘yxati</label>
        <textarea id="bulk-t" rows={8} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off"
          className="w-full rounded-2xl border border-line p-3 font-mono text-sm outline-none focus:border-indigo" placeholder={'Karimova Dilnoza\tkarimova.dilnoza\tolma123'} />
        {parsed.errors.length > 0 && <ul role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2 flex flex-col gap-0.5">{parsed.errors.map((e, i) => <li key={i}>{e.line ? `${e.line}-qator: ` : ''}{e.reason}</li>)}</ul>}
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-dark" disabled={busy || !parsed.rows.length} onClick={createAll}><Icon name="plus" />{busy ? 'Ochilmoqda…' : parsed.rows.length ? `${parsed.rows.length} ta hisob ochish` : 'Hisob ochish'}</button>
          {parsed.rows.length > 0 && !busy && <span className="text-sm text-muted">Rol: ustoz</span>}
        </div>
        {fails.length > 0 && <div role="alert" className="text-sm text-amber-900 bg-amber-50 rounded-xl px-3 py-2"><p className="font-semibold mb-1">{fails.length} ta hisob ochilmadi — ular yuqoridagi maydonda qoldi:</p><ul>{fails.map((f) => <li key={f.login}>{f.login}: {f.reason}</li>)}</ul></div>}
        {done.length > 0 && (
          <div className="rounded-2xl bg-[#E6F6F3] p-4 flex flex-wrap items-center gap-3">
            <p className="flex-1 min-w-[200px] font-semibold text-[#0F5F58]">{done.length} ta ustoz hisobi ochildi. Kartochkalarni hozir chop eting: sahifa yangilansa, parollar bu yerda qolmaydi.</p>
            <button className="btn-ghost" onClick={() => printCards(done)}><Icon name="pen" />Kartochkalarni chop etish</button>
          </div>
        )}
      </section>

      <section className="card p-6 flex flex-col gap-3" aria-labelledby="tl-h">
        <h2 id="tl-h" className="text-2xl font-bold">Ustozlar natijalari · {teachers.length}</h2>
        {teachers.length === 0 ? <p className="text-muted">Hali ustoz yo‘q. Yuqoridagi ro‘yxat orqali qo‘shing.</p> : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm min-w-[520px]">
              <thead><tr className="text-left text-muted border-b border-line"><th className="py-2 px-2 font-semibold">Ustoz</th><th className="px-2 font-semibold">Login</th><th className="px-2 font-semibold text-right">Daraja</th><th className="px-2 font-semibold text-right">XP</th><th className="px-2 font-semibold text-right">Zanjir</th></tr></thead>
              <tbody>{teachers.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="py-2 px-2 font-semibold">{u.fullName}</td>
                  <td className="px-2 font-mono text-[13px] text-muted">{u.login || (u.email || '').split('@')[0]}</td>
                  <td className="px-2 text-right">{E.levelProgress(u.xp || 0).level}</td>
                  <td className="px-2 text-right font-bold">{u.xp || 0}</td>
                  <td className="px-2 text-right">{u.streakCount || 0}</td>
                </tr>))}</tbody>
            </table>
          </div>
        )}
        <p className="text-[13px] text-muted">Parolni almashtirish yoki hisobni o‘chirish — Boshqaruv sahifasidagi “Foydalanuvchilar” ro‘yxatida.</p>
      </section>
    </div>
  )
}
