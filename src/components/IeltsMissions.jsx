import { useState } from 'react'
import { Icon, Bar } from './ui.jsx'
import { MISSIONS, MISSION_WEEKS, missionStatus } from '../lib/ieltsMissions.js'

const key = (uid) => 'zis-ielts-missions-' + uid
const loadManual = (uid) => { try { return JSON.parse(localStorage.getItem(key(uid)) || '{}') } catch { return {} } }

// IELTS Missiyalari: 4 haftalik bosqichma-bosqich yo'l, natijalardan avtomatik belgilanadi
export default function IeltsMissions({ rows, userId, onGo }) {
  const [manual, setManual] = useState(() => loadManual(userId))
  const st = missionStatus(rows, manual)
  function toggle(id) { const m = { ...manual, [id]: !manual[id] }; setManual(m); localStorage.setItem(key(userId), JSON.stringify(m)) }
  return (
    <div className="flex flex-col gap-5">
      <div className="card p-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-2xl font-bold flex-1">IELTS Missiyalari</h2>
          <span className="font-display text-3xl font-bold">{st.count}<span className="text-muted text-xl">/{st.total}</span></span>
        </div>
        <Bar pct={(st.count / st.total) * 100} color="#0F766E" />
        <p className="text-sm text-muted">4 haftalik yo‘l: har hafta 5 ta missiya. Testlar va AI tahlillari avtomatik belgilanadi; darslarni o‘zingiz belgilaysiz. Keyingi hafta oldingisidan 3 ta missiya bajarilganda ochiladi.</p>
        {st.next && (
          <button onClick={() => onGo(st.next.tab)} className="self-start flex items-center gap-3 rounded-2xl bg-[#E6F6F3] px-4 py-3 text-left hover:brightness-95">
            <Icon name="target" className="text-teal shrink-0" />
            <span><span className="block text-[13px] font-bold text-teal">KEYINGI MISSIYA</span><span className="font-semibold">{st.next.title}</span></span>
            <Icon name="arrow" size={18} className="ml-2" />
          </button>
        )}
        {!st.next && st.count === st.total && <p className="chip bg-green-100 text-green-800 self-start">Barcha missiyalar bajarildi — endi to‘liq mock’larni muntazam topshiring!</p>}
      </div>

      {MISSION_WEEKS.map((w, wi) => {
        const open = st.unlocked[wi]
        return (
          <section key={w.n} className={`card p-5 flex flex-col gap-3 ${open ? '' : 'opacity-60'}`} aria-label={`${w.n}-hafta`}>
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-lg font-bold">{w.n}-hafta · {w.title}</h3>
              <span className="text-sm text-muted flex-1">{w.goal}</span>
              <span className="chip bg-paper">{st.weekDone(w.n)}/5</span>
              {!open && <span className="chip bg-paper"><Icon name="lock" size={14} />Yopiq</span>}
            </div>
            <ul className="flex flex-col divide-y divide-line">
              {MISSIONS.filter((m) => m.week === w.n).map((m) => {
                const ok = st.done[m.id]
                return (
                  <li key={m.id} className="py-3 flex items-center gap-3">
                    {m.manual ? (
                      <button onClick={() => open && toggle(m.id)} disabled={!open} role="checkbox" aria-checked={ok} aria-label={m.title} className={`w-7 h-7 rounded-full border-2 grid place-items-center shrink-0 ${ok ? 'bg-teal border-teal text-white' : 'border-line'}`}>{ok && <Icon name="check" size={16} />}</button>
                    ) : (
                      <span title="Natijadan avtomatik" className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${ok ? 'bg-teal text-white' : 'bg-paper text-muted'}`}><Icon name={ok ? 'check' : 'bolt'} size={16} /></span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold ${ok ? 'line-through decoration-2 text-muted' : ''}`}>{m.title}</p>
                      <p className="text-sm text-muted">{m.desc}</p>
                    </div>
                    {open && !ok && <button onClick={() => onGo(m.tab)} className="btn-ghost h-9 px-3 shrink-0">Boshlash</button>}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
