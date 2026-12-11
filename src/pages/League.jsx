import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon } from '../components/ui.jsx'

function untilMonday() {
  const now = new Date(); const tz = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tashkent' }))
  const dow = tz.getDay() || 7; const next = new Date(tz); next.setDate(tz.getDate() + (8 - dow)); next.setHours(0, 0, 0, 0)
  const ms = next - tz; const d = Math.floor(ms / 864e5); const h = Math.floor((ms % 864e5) / 36e5)
  return `${d} kun ${h} soat`
}

export default function League() {
  const { user } = useApp()
  const [data, setData] = useState(null)
  useEffect(() => { api.league().then(setData) }, [user.xp])
  const tier = E.TIERS[(user.leagueTier || 1) - 1]
  const zoneStyle = { up: 'bg-green-50', down: 'bg-red-50', stay: '' }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">{E.BAND_LABEL[E.bandFor(user)]} · 30 kishilik guruh</p><h1 className="text-4xl font-bold">Haftalik liga</h1></div>
        <Link to="/app/rating" className="btn-ghost h-10"><Icon name="star" size={16} />Umumiy reyting</Link>
        <span className="chip bg-white border border-line h-10 px-4"><Icon name="clock" size={16} />Yangilanishiga: {untilMonday()}</span>
      </div>

      <ol className="flex gap-2 overflow-x-auto pb-1" aria-label="Ligalar">
        {E.TIERS.map((t) => (
          <li key={t.id} className={`shrink-0 rounded-2xl px-4 py-3 min-w-[130px] border-2 ${t.id === tier.id ? 'border-ink bg-white' : 'border-transparent bg-white/60'}`}>
            <span className="w-8 h-8 rounded-full grid place-items-center mb-1" style={{ background: t.color }}><Icon name="trophy" size={16} className="text-white" /></span>
            <span className="block font-bold">{t.name}</span>
            <span className="block text-[12px] text-muted">{t.promote ? `Top ${t.promote} o‘tadi` : 'Eng yuqori'}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <section className="card p-4 sm:p-6 flex-1 min-w-0 w-full">
          <div className="flex justify-between items-center mb-3 px-2"><h2 className="text-xl font-bold">{tier.name} ligasi</h2><span className="text-sm text-muted">Top-3: {tier.rewards.join(' / ')} tanga</span></div>
          {!data ? <p className="p-4 text-muted">Yuklanmoqda…</p> : (
            <ol className="flex flex-col gap-1">
              {data.rows.map((r, idx) => (
                <li key={r.id}>
                  {idx > 0 && data.rows[idx - 1].zone === 'up' && r.zone !== 'up' && <p className="text-[12px] font-bold text-green-700 px-3 py-1">↑ O‘tish zonasi</p>}
                  {r.zone === 'down' && data.rows[idx - 1]?.zone !== 'down' && <p className="text-[12px] font-bold text-red-700 px-3 py-1">↓ Tushish zonasi</p>}
                  <div className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl ${r.me ? 'bg-indigo-soft ring-2 ring-indigo' : zoneStyle[r.zone]}`}>
                    <span className={`w-8 h-8 rounded-lg grid place-items-center font-display font-bold ${r.rank <= 3 ? 'text-[#0B1020]' : 'text-muted'}`} style={r.rank <= 3 ? { background: ['#FFCD1F', '#C9CED9', '#E3A06A'][r.rank - 1] } : {}}>{r.rank}</span>
                    <span className={`w-9 h-9 rounded-full grid place-items-center font-bold text-sm ${r.frame === 'epic' ? 'ring-2 ring-offset-2 ring-fuchsia-500' : r.frame === 'basic' ? 'ring-2 ring-indigo' : ''} bg-paper`}>{r.name.slice(0, 2).toUpperCase()}</span>
                    <span className="flex-1 min-w-0 truncate font-semibold">{r.me ? `${r.name} (siz)` : r.name}</span>
                    <span className="font-display font-bold">{r.xp} XP</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
        <aside className="lg:w-[320px] w-full card p-6 flex flex-col gap-3 text-[15px]">
          <h2 className="text-lg font-bold">Qoidalar</h2>
          <p>Faqat shu haftada yig‘ilgan XP hisoblanadi. Har dushanba 00:00 da yangilanadi.</p>
          <table className="text-sm w-full"><thead><tr className="text-left text-muted"><th className="py-1">Liga</th><th>O‘tish</th><th>Tushish</th></tr></thead>
            <tbody>{E.TIERS.map((t) => <tr key={t.id} className="border-t border-line"><td className="py-1.5 font-semibold">{t.name}</td><td>{t.promote ? `Top ${t.promote}` : '—'}</td><td>{t.id === 1 ? 'Yo‘q' : `${t.demoteFrom}–30`}</td></tr>)}</tbody></table>
          <p className="text-muted text-sm">1–4, 5–7, 8–11-sinflar va ustozlar alohida ligalarda raqobatlashadi. Hamma birga — <Link to="/app/rating" className="text-indigo font-semibold">umumiy reytingda</Link>.</p>
        </aside>
      </div>
    </div>
  )
}
