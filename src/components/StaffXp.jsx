import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon, Bar } from './ui.jsx'

// Ustoz / admin paneli tepasida: o'z XP, darajasi, bugungi kvestlari va umumiy reytingdagi o'rni
export default function StaffXp({ vivid = false }) {
  const { user, daily } = useApp()
  const [rank, setRank] = useState(null)
  useEffect(() => {
    api.leaderboard({ scope: 'all', period: 'week', limit: 3 }).then((r) => setRank(r.rows.find((x) => x.me) || null)).catch(() => setRank(null))
  }, [user.xp])
  const lp = E.levelProgress(user.xp || 0)
  const q = E.questProgress(daily, 'staff')
  return (
    <section className={`staff-xp card p-5 sm:p-6 flex flex-wrap gap-5 items-center ${vivid ? 'is-vivid' : ''}`} aria-label="Mening XP">
      <div className="flex items-center gap-4 flex-[1_1_240px] min-w-0">
        <span className="staff-lvl w-14 h-14 shrink-0 rounded-2xl bg-indigo text-white grid place-items-center font-display text-2xl font-bold" title="Daraja">{lp.level}</span>
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <p className="font-bold">{user.xp || 0} XP · {E.ROLE_LABEL[user.role]}</p>
          <Bar pct={lp.pct} h={8} />
          <p className="text-[13px] text-muted">Bugun: {daily?.xp || 0} XP · zanjir {user.streakCount || 0} kun</p>
        </div>
      </div>
      <ul className="flex-[1_1_240px] min-w-0 flex flex-col gap-1.5 text-[14px]" aria-label="Bugungi kvestlar">
        {q.list.map((x) => (
          <li key={x.key} className="flex items-center gap-2">
            <span className={`w-5 h-5 shrink-0 rounded-full grid place-items-center ${x.done ? 'bg-lime' : 'staff-todo bg-paper border border-line'}`}>{x.done && <Icon name="check" size={12} />}</span>
            <span className={x.done ? 'line-through text-muted' : ''}>{x.t}</span>
          </li>
        ))}
        <li className="text-[13px] text-muted">{q.claimed ? 'Kvest bonusi olindi: +40 XP' : 'Hammasi bajarilsa: +40 XP, +20 tanga'}</li>
      </ul>
      <Link to="/app/rating" className="flex-[0_1_auto] btn-dark h-12"><Icon name="star" size={18} />{rank ? `Reytingda ${rank.rank}-o‘rin` : 'Umumiy reyting'}</Link>
    </section>
  )
}
