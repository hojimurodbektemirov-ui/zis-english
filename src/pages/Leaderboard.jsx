import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon } from '../components/ui.jsx'

const SCOPES = [['all', 'Hammasi'], ['student', 'O‘quvchilar'], ['staff', 'Ustoz va adminlar']]
const PERIODS = [['week', 'Shu hafta'], ['all', 'Barcha vaqt']]
const ROLE_CHIP = { student: 'bg-indigo-soft text-indigo', teacher: 'bg-amber-100 text-amber-900', admin: 'bg-ink text-white' }
const MEDAL = ['#FFCD1F', '#C9CED9', '#E3A06A']

function Avatar({ r, size = 'w-9 h-9 text-sm' }) {
  return <span className={`${size} shrink-0 rounded-full grid place-items-center font-bold bg-paper ${r.frame === 'epic' ? 'ring-2 ring-offset-2 ring-fuchsia-500' : r.frame === 'basic' ? 'ring-2 ring-indigo' : ''}`}>{(r.name || '?').slice(0, 2).toUpperCase()}</span>
}
const who = (r) => E.ROLE_LABEL[r.role] + (r.role === 'student' && r.grade ? ` · ${r.grade}-sinf` : '')

export default function Leaderboard() {
  const { user } = useApp()
  const [scope, setScope] = useState('all')
  const [period, setPeriod] = useState('week')
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    setData(null); setErr('')
    api.leaderboard({ scope, period, limit: 50 }).then(setData).catch((e) => setErr(e.message))
  }, [scope, period, user.xp])

  const rows = data?.rows || []
  const top = rows.filter((r) => r.rank <= 3).slice(0, 3)
  const mine = rows.find((r) => r.me)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">O‘quvchilar, ustozlar va adminlar birga</p><h1 className="text-4xl font-bold">Umumiy reyting</h1></div>
        <Link to="/app/league" className="btn-ghost h-10"><Icon name="trophy" size={16} />Haftalik liga</Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div role="tablist" aria-label="Davr" className="flex gap-1 p-1 bg-white border border-line rounded-2xl">
          {PERIODS.map(([k, l]) => <button key={k} role="tab" aria-selected={period === k} onClick={() => setPeriod(k)} className={`h-10 px-4 rounded-xl font-semibold ${period === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>)}
        </div>
        <div role="tablist" aria-label="Kimlar" className="flex gap-1 p-1 bg-white border border-line rounded-2xl overflow-x-auto max-w-full">
          {SCOPES.map(([k, l]) => <button key={k} role="tab" aria-selected={scope === k} onClick={() => setScope(k)} className={`shrink-0 h-10 px-4 rounded-xl font-semibold ${scope === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>)}
        </div>
      </div>

      {data?.fallback && <p className="chip bg-amber-100 text-amber-900 self-start h-auto py-2">Ustozlar reytingi server yangilanganidan keyin ko‘rinadi. Hozircha faqat shu haftalik liga natijalari.</p>}
      {err && <p className="card p-5 text-red-700">Reytingni yuklab bo‘lmadi: {err}. Sahifani yangilab ko‘ring.</p>}

      {!data && !err ? <p className="text-muted">Yuklanmoqda…</p> : data && (
        <>
          {top.length > 0 && (
            <ol className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]" aria-label="Eng yaxshi uchlik">
              {top.map((r) => (
                <li key={r.id} className={`card p-5 flex items-center gap-3 ${r.me ? 'ring-2 ring-indigo' : ''}`}>
                  <span className="w-10 h-10 shrink-0 rounded-xl grid place-items-center font-display text-lg font-bold text-[#0B1020]" style={{ background: MEDAL[r.rank - 1] }}>{r.rank}</span>
                  <Avatar r={r} size="w-11 h-11 text-base" />
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold truncate">{r.name}{r.me ? ' (siz)' : ''}</span>
                    <span className="block text-[13px] text-muted truncate">{who(r)}</span>
                  </span>
                  <span className="font-display font-bold whitespace-nowrap">{r.xp} XP</span>
                </li>
              ))}
            </ol>
          )}

          <section className="card p-3 sm:p-5">
            {rows.length === 0 ? (
              <div className="p-6 text-center flex flex-col items-center gap-2">
                <p className="font-bold text-lg">{period === 'week' ? 'Bu hafta hali hech kim XP yig‘magan' : 'Hali XP yo‘q'}</p>
                <p className="text-muted">Birinchi bo‘ling: bitta dars yoki o‘yin XP beradi.</p>
                <Link to="/app/learn" className="btn-dark h-11 mt-2">Darsni boshlash</Link>
              </div>
            ) : (
              <ol className="flex flex-col gap-1">
                {rows.map((r, idx) => (
                  <li key={r.id}>
                    {idx > 0 && r.rank > rows[idx - 1].rank + 1 && rows[idx - 1].rank < 50 && r.me && <p className="text-center text-muted text-sm py-1" aria-hidden="true">⋯</p>}
                    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl ${r.me ? 'bg-indigo-soft ring-2 ring-indigo' : ''}`}>
                      <span className={`w-8 h-8 shrink-0 rounded-lg grid place-items-center font-display font-bold ${r.rank <= 3 ? 'text-[#0B1020]' : 'text-muted'}`} style={r.rank <= 3 ? { background: MEDAL[r.rank - 1] } : {}}>{r.rank}</span>
                      <Avatar r={r} />
                      <span className="flex-1 min-w-0 truncate font-semibold">{r.name}{r.me ? ' (siz)' : ''}</span>
                      <span className={`chip hidden sm:inline-flex ${ROLE_CHIP[r.role] || 'bg-paper'}`}>{who(r)}</span>
                      {r.level != null && <span className="text-[13px] text-muted hidden md:inline">Daraja {r.level}</span>}
                      <span className="font-display font-bold whitespace-nowrap">{r.xp} XP</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
          {!mine && E.EARNS_XP(user.role) && <p className="text-muted text-sm">Siz hali ro‘yxatda yo‘qsiz: XP yig‘ing — {period === 'week' ? 'har dushanba hisob yangidan boshlanadi' : 'jami XP bo‘yicha'}.</p>}
          <p className="text-muted text-sm">XP darslar, IELTS/CEFR darslari, o‘yinlar va duel uchun yoziladi. Ustozlar uy vazifasi berish va kupon so‘rovlarini ko‘rib chiqish uchun ham XP oladi. Haftalik ligada esa ustozlar o‘z guruhida bo‘ladi, o‘quvchilarning o‘rnini egallamaydi.</p>
        </>
      )}
    </div>
  )
}
