import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import * as P from '../lib/progress.js'
import { Icon } from './ui.jsx'
import { Confetti, CountUp } from './Celebrate.jsx'

// Faollik, so'zlar va imtihon natijalari — bir marta yuklanadi
export function useProgressData(user) {
  const [data, setData] = useState(null)
  useEffect(() => {
    let on = true
    Promise.all([
      api.myActivity(400).catch(() => []),
      api.reviews().catch(() => ({})),
      api.examResults('ielts').catch(() => []),
      api.mocks().catch(() => []),
    ]).then(([logs, reviews, ielts, mocks]) => { if (on) setData({ logs, reviews, ielts, mocks }) })
    return () => { on = false }
  }, [user?.id, user?.xp])
  return data
}

// ── Kunlik maqsad halqasi ──
export function GoalRing({ value, goal, size = 132, stroke = 12, dark = true }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  const pct = Math.min(1, goal ? value / goal : 0)
  const done = pct >= 1
  return (
    <div className={`relative shrink-0 ${done ? 'ring-done' : ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? 'rgba(255,255,255,.14)' : '#EEF0F7'} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#goalg)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="goal-arc" />
        <defs><linearGradient id="goalg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D4FF3A" /><stop offset="1" stopColor="#5EEAD4" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        {done
          ? <span className="flex flex-col items-center gap-1 pop"><Icon name="check" size={34} stroke={3} className="text-lime" /><span className="text-[12px] font-bold opacity-80">Bajarildi</span></span>
          : <span className="flex flex-col items-center gap-1"><span className="font-display text-3xl font-bold tabular-nums"><CountUp value={value} /></span><span className="text-[12px] font-semibold opacity-90">/ {goal} XP</span></span>}
      </div>
    </div>
  )
}

export function GoalPicker({ uid, goal, onChange, onClose }) {
  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label="Kunlik maqsad">
      {P.GOALS.map((g) => (
        <button key={g.xp} role="radio" aria-checked={goal === g.xp} onClick={() => { P.setGoal(uid, g.xp); onChange(g.xp); onClose?.() }}
          className={`flex items-center gap-3 rounded-2xl px-4 h-14 text-left border transition ${goal === g.xp ? 'bg-lime text-ink border-lime' : 'bg-white/5 border-white/15 hover:bg-white/10'}`}>
          <span className="font-display font-bold text-lg w-16">{g.xp} XP</span>
          <span className="flex-1"><span className="block font-semibold">{g.name}</span><span className={`text-[12px] ${goal === g.xp ? 'text-ink/70' : 'opacity-90'}`}>{g.note}</span></span>
          {goal === g.xp && <Icon name="check" />}
        </button>
      ))}
    </div>
  )
}

// Bosh sahifa qahramon blokidagi "Bugun" kartasi: halqa + maqsadni tanlash
export function DailyGoalCard({ user, todayXp }) {
  const [goal, setGoal] = useState(() => P.getGoal(user.id))
  const [edit, setEdit] = useState(false)
  const [burst, setBurst] = useState(null)
  const done = todayXp >= goal
  useEffect(() => {
    const k = `zis-goal-hit-${user.id}`
    if (done && localStorage.getItem(k) !== E.dayOf()) { localStorage.setItem(k, E.dayOf()); setBurst(Date.now()) }
  }, [done, user.id])
  const streakSafe = user.streakLastDay === E.dayOf()
  return (
    <div className="flex-[1_1_330px] min-w-0 bg-white/10 border border-white/15 rounded-3xl p-5 flex flex-col gap-4">
      <Confetti burst={burst} origin={{ x: 0.75, y: 0.3 }} count={90} />
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">Kunlik maqsad</span>
        <button onClick={() => setEdit((x) => !x)} className="text-[13px] font-semibold px-3 h-8 rounded-full bg-white/10 hover:bg-white/20" aria-expanded={edit}>{edit ? 'Yopish' : 'O‘zgartirish'}</button>
      </div>
      {edit ? <GoalPicker uid={user.id} goal={goal} onChange={setGoal} onClose={() => setEdit(false)} /> : (
        <div className="flex items-center gap-5">
          <GoalRing value={todayXp} goal={goal} />
          <div className="flex flex-col gap-2 text-sm min-w-0">
            <p className="font-semibold text-base leading-snug">{done ? 'Bugungi maqsad bajarildi!' : `Yana ${goal - todayXp} XP`}</p>
            <p className="opacity-95 flex items-center gap-1.5"><Icon name="flame" size={16} className={streakSafe ? 'text-orange-300 flicker' : 'opacity-60'} fill={streakSafe ? '#FDBA74' : 'none'} />{streakSafe ? 'Zanjir saqlandi' : `Zanjir uchun ${Math.max(0, E.STREAK_MIN_XP - todayXp)} XP`}</p>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Hafta lentasi ──
export function WeekStrip({ map }) {
  const days = P.weekStrip(map)
  return (
    <ol className="grid grid-cols-7 gap-1.5" aria-label="Shu hafta">
      {days.map((d, i) => (
        <li key={d.day} className="flex flex-col items-center gap-1.5" title={`${d.day}: ${d.xp} XP`}>
          <span className={`text-[12px] font-bold ${d.today ? 'text-ink' : 'text-muted'}`}>{d.label}</span>
          <span style={{ animationDelay: i * 60 + 'ms' }} className={`rise w-10 h-10 sm:w-11 sm:h-11 rounded-2xl grid place-items-center ${d.kept ? 'bg-orange-100 text-flame' : d.future ? 'bg-paper text-gray-300 border border-dashed border-line' : 'bg-paper text-gray-400'} ${d.today ? 'ring-2 ring-offset-2 ring-flame/60' : ''}`}>
            <Icon name={d.kept ? 'flame' : d.future ? 'clock' : 'x'} size={d.kept ? 22 : 16} fill={d.kept ? '#FDBA74' : 'none'} className={d.kept && d.today ? 'flicker' : ''} />
          </span>
          <span className="sr-only">{d.kept ? 'zanjir saqlangan' : d.future ? 'hali oldinda' : 'o‘tkazib yuborilgan'}</span>
        </li>
      ))}
    </ol>
  )
}

// ── Faollik xaritasi (17 hafta) ──
const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek']
export function Heatmap({ map, weeks = 26 }) {
  const cols = P.heatmap(map, weeks)
  const box = useRef(null)
  // Tor ekranda eng yangi haftalar ko'rinib tursin
  useEffect(() => { if (box.current) box.current.scrollLeft = box.current.scrollWidth }, [])
  return (
    <div ref={box} className="overflow-x-auto -mx-1 px-1 pb-1">
      <div className="inline-flex flex-col gap-1.5 min-w-full">
        <div className="flex gap-[5px] pl-7 text-[11px] text-muted h-4">
          {cols.map((c, i) => { const m = +c[0].day.slice(5, 7) - 1; const show = i === 0 || +cols[i - 1][0].day.slice(5, 7) - 1 !== m; return <span key={i} className="w-[18px] shrink-0">{show ? MONTHS[m] : ''}</span> })}
        </div>
        <div className="flex gap-[5px]">
          <div className="flex flex-col gap-[5px] w-6 text-[11px] text-muted">{P.WEEKDAYS.map((d, i) => <span key={d} className="h-[18px] leading-[18px]">{i % 2 === 0 ? d : ''}</span>)}</div>
          {cols.map((col, i) => (
            <div key={i} className="flex flex-col gap-[5px]">
              {col.map((c) => <span key={c.day} title={c.level < 0 ? '' : `${c.day}: ${c.xp} XP`} className={`w-[18px] h-[18px] rounded-[5px] hm hm-${c.level < 0 ? 'x' : c.level}`} style={{ animationDelay: i * 18 + 'ms' }} />)}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-muted self-end">Kam {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`w-3.5 h-3.5 rounded-[4px] hm-${l}`} />)} Ko‘p</div>
      </div>
    </div>
  )
}

export function ActivityCard({ data, user }) {
  const map = useMemo(() => P.xpByDay(data?.logs), [data])
  const st = P.streakStats(map)
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="act-h">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="eyebrow">Faollik</p><h2 id="act-h" className="text-xl font-bold">Shu hafta va oxirgi 6 oy</h2></div>
        <div className="flex gap-4 text-sm">
          <span><b className="font-display text-xl">{user.streakCount || 0}</b> <span className="text-muted">kun zanjir</span></span>
          <span><b className="font-display text-xl">{Math.max(st.longest, user.streakCount || 0)}</b> <span className="text-muted">eng uzun</span></span>
          <span className="hidden sm:inline"><b className="font-display text-xl">{st.activeDays}</b> <span className="text-muted">faol kun</span></span>
        </div>
      </div>
      {!data ? <div className="h-40 rounded-2xl bg-paper skeleton" /> : <><WeekStrip map={map} /><Heatmap map={map} /></>}
    </section>
  )
}

// ── Yutuqlar ──
export function Medal({ tier, icon, size = 64, locked }) {
  const m = P.MEDALS[Math.max(0, tier - 1)]
  const id = `md-${icon}-${tier}-${size}`
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className={locked ? 'opacity-40 grayscale' : ''}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={locked ? '#CBD2DE' : m.light} /><stop offset="1" stopColor={locked ? '#94A0B4' : m.color} /></linearGradient></defs>
      <path d="M32 3 55 15v26c0 10-10 17-23 20C19 58 9 51 9 41V15z" fill={`url(#${id})`} />
      <path d="M32 9 50 18.5V41c0 7.5-7.6 13-18 15.5C21.6 54 14 48.5 14 41V18.5z" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      <g transform="translate(20 19)" stroke="#0B1020" strokeOpacity=".82" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={MEDAL_ICON[icon]} /></g>
      {!locked && tier > 0 && <g>{Array.from({ length: tier }, (_, i) => <circle key={i} cx={32 - (tier - 1) * 4 + i * 8} cy="50" r="2.4" fill="#fff" />)}</g>}
    </svg>
  )
}
// 24×24 ikonkalar 0.95 masshtabda (Medal ichida)
const MEDAL_ICON = {
  flame: 'M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  cards: 'M3 7h13v13H3zM8 3h13v13',
  book: 'M3 5h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v14h-7a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3z',
  star: 'M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z',
  swords: 'M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M9.5 6.5 14 2h3v3l-4.5 4.5M5 14l-2 2 2 2 2-2',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4',
}

const fmt = (a, v) => (a.label ? a.label(v) : `${v.toLocaleString('ru-RU')} ${a.unit}`.trim())

export function AchievementsCard({ data, user, compact = false }) {
  const list = useMemo(() => (data ? P.achievements(P.achievementValues({ user, logs: data.logs, reviews: data.reviews })) : null), [data, user])
  const [fresh, setFresh] = useState([])
  useEffect(() => {
    if (!list) return
    const n = P.newlyUnlocked(list, P.seenAchievements(user.id))
    if (n.length) setFresh(n)
    P.markAchievements(user.id, list)
  }, [list, user.id])
  if (!list) return <section className="card p-6"><div className="h-40 rounded-2xl bg-paper skeleton" /></section>
  const earned = list.reduce((s, a) => s + a.tier, 0), total = list.length * 4
  const shown = compact ? [...list].sort((a, b) => (b.tier ? 1 : 0) - (a.tier ? 1 : 0) || b.pct - a.pct).slice(0, 6) : list
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="ach-h">
      {fresh.length > 0 && (
        <div role="status" className="relative overflow-hidden rounded-3xl bg-ink text-white p-5 flex items-center gap-4 ach-new">
          <Confetti burst={fresh} origin={{ x: 0.5, y: 0.5 }} count={120} />
          <span className="medal-pop shrink-0"><Medal tier={fresh[0].tier} icon={fresh[0].icon} size={64} /></span>
          <div className="flex-1 min-w-0">
            <p className="eyebrow !text-lime">Yangi yutuq</p>
            <p className="text-lg font-bold">{fresh[0].title} — {P.MEDALS[fresh[0].tier - 1].name}{fresh.length > 1 ? ` va yana ${fresh.length - 1} ta` : ''}</p>
          </div>
          <button onClick={() => setFresh([])} className="w-10 h-10 rounded-full grid place-items-center hover:bg-white/10" aria-label="Yopish"><Icon name="x" /></button>
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="eyebrow">Yutuqlar</p><h2 id="ach-h" className="text-xl font-bold">{earned} / {total} medal</h2></div>
        {compact && <Link to="/app/profile#yutuqlar" className="py-2 text-indigo font-semibold text-sm">Hammasi →</Link>}
      </div>
      <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr))]">
        {shown.map((a, i) => (
          <li key={a.id} style={{ animationDelay: i * 50 + 'ms' }} className={`rise flex items-center gap-3 rounded-2xl p-3 border ${a.tier ? 'border-line bg-white' : 'border-dashed border-line bg-paper'}`}>
            <span className={a.tier ? 'medal-hover' : ''}><Medal tier={a.tier} icon={a.icon} size={56} locked={!a.tier} /></span>
            <span className="flex-1 min-w-0 flex flex-col gap-1">
              <span className="font-semibold leading-tight">{a.title}</span>
              <span className="text-[12px] text-muted leading-tight">{a.done ? `Hammasi ochildi · ${fmt(a, a.value)}` : `${fmt(a, a.value)} / ${fmt(a, a.next)} ${a.what}`}</span>
              <span className="h-1.5 rounded-full bg-paper overflow-hidden" role="progressbar" aria-valuenow={a.pct} aria-valuemin={0} aria-valuemax={100} aria-label={a.title}>
                <span className="block h-full rounded-full transition-all duration-700" style={{ width: a.pct + '%', background: P.MEDALS[Math.min(3, a.tier)].color }} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

// ── IELTS maqsadi: band, imtihon sanasi, ko'nikmalar ──
export function IeltsGoalCard({ data, user }) {
  const [g, setG] = useState(() => P.getIeltsGoal(user.id))
  const [edit, setEdit] = useState(false)
  const skills = useMemo(() => P.skillBands(data?.ielts || [], data?.mocks || []), [data])
  const overall = P.overallBand(skills)
  const left = P.daysUntil(g.date)
  const known = P.SKILLS.filter((s) => skills[s.id] != null)
  const weakest = known.length ? [...known].sort((a, b) => skills[a.id] - skills[b.id])[0] : null
  function save(next) { setG(next); P.setIeltsGoal(user.id, next) }
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="ig-h">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow">IELTS maqsadi</p><h2 id="ig-h" className="text-xl font-bold">Band {g.band.toFixed(1)} sari</h2></div>
        <button onClick={() => setEdit((x) => !x)} className="btn-ghost h-10 px-4 text-sm" aria-expanded={edit}><Icon name="settings" size={16} />{edit ? 'Tayyor' : 'Sozlash'}</button>
      </div>
      {edit && (
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Maqsad band
            <select className="input" value={g.band} onChange={(e) => save({ ...g, band: +e.target.value })}>{P.BAND_STEPS.slice(2).map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Imtihon sanasi
            <input type="date" className="input" value={g.date} min={E.dayOf()} onChange={(e) => save({ ...g, date: e.target.value })} />
          </label>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[140px] rounded-2xl bg-indigo-soft p-4">
          <p className="text-[13px] text-muted">Imtihongacha</p>
          {left == null ? <button onClick={() => setEdit(true)} className="font-semibold text-indigo py-2">Sanani belgilang</button>
            : <p className="font-display text-3xl font-bold">{left < 0 ? 'o‘tdi' : <><CountUp value={left} /> <span className="text-base font-medium text-muted">kun</span></>}</p>}
        </div>
        <div className="flex-1 min-w-[140px] rounded-2xl bg-paper p-4">
          <p className="text-[13px] text-muted">Hozirgi taxmin</p>
          <p className="font-display text-3xl font-bold">{overall ?? (known.length ? '…' : '—')} <span className="text-base font-medium text-muted">/ {g.band.toFixed(1)}</span></p>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {P.SKILLS.map((s) => {
          const b = skills[s.id]
          return (
            <li key={s.id} className="flex items-center gap-3">
              <span className="w-[86px] text-sm font-semibold">{s.name}</span>
              <span className="relative flex-1 h-3 rounded-full bg-paper overflow-visible" aria-label={`${s.name}: ${b ?? 'natija yo‘q'}`}>
                <span className="absolute inset-y-0 left-0 rounded-full bar-grow" style={{ width: ((b || 0) / 9) * 100 + '%', background: b != null && b >= g.band ? '#18794E' : '#4338CA' }} />
                <span className="absolute -top-1 -bottom-1 w-[3px] rounded bg-ink/70" style={{ left: `calc(${(g.band / 9) * 100}% - 1px)` }} title={`Maqsad ${g.band}`} />
              </span>
              <span className="w-10 text-right font-display font-bold">{b ?? '—'}</span>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-muted">
        {weakest ? <>Eng ko‘p o‘sish joyi — <b className="text-ink">{weakest.name}</b>. <Link to={weakest.to} className="text-indigo font-semibold">Shu bo‘limni mashq qilish →</Link></>
          : <>Hali natija yo‘q. <Link to="/ielts" className="text-indigo font-semibold">IELTS bo‘limida</Link> birinchi testni ishlang — ko‘nikmalar shu yerda ko‘rinadi.</>}
        {known.length > 0 && known.length < 4 && ' Umumiy band 4 ta ko‘nikma bo‘yicha natija bo‘lganda hisoblanadi.'}
      </p>
    </section>
  )
}
