import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { kidsLessons, middleUnits, examTopics } from '../lib/quiz.js'
import { Icon, Bar } from '../components/ui.jsx'
import Koko from '../components/Koko.jsx'
import Roadmap from '../components/Roadmap.jsx'
import { PassportCard, YearCard } from '../components/Journey.jsx'
import { DailyGoalCard, ActivityCard, AchievementsCard, IeltsGoalCard, useProgressData } from '../components/Progress.jsx'

export default function Home() {
  const { user, setUser, daily, toast } = useApp()
  const band = E.bandOf(user.grade)
  const kid = band === 'kids'
  const q = E.questProgress(daily, band)
  const lp = E.levelProgress(user.xp)
  const [hw, setHw] = useState([]); const [cls, setCls] = useState(null); const [code, setCode] = useState(''); const [due, setDue] = useState(0); const [mocks, setMocks] = useState([])
  useEffect(() => {
    api.homeworkForMe().then(setHw); api.myClass().then(setCls)
    api.reviews().then((r) => setDue(Object.values(r).filter((c) => c.due <= E.dayOf()).length))
    if (band === 'exam') api.mocks().then(setMocks)
  }, [band])

  const next = band === 'kids' ? kidsLessons(user.grade)[0] : band === 'middle' ? middleUnits(user.grade)[0] : examTopics()[0]
  const nextHref = band === 'kids' ? `/app/lesson/kids/${next.id}` : band === 'middle' ? `/app/lesson/unit/${next.id}` : `/app/lesson/grammar/${next.id}`
  const todayXp = daily?.xp || 0
  const canRepair = user.streakBrokenOn && E.dayDiff(E.dayOf(), user.streakBrokenOn) <= 1 && user.streakRepairMonth !== E.dayOf().slice(0, 7)
  const predicted = E.predictScore(mocks, 'ielts')
  const progress = useProgressData(user)

  async function repair() { const r = await api.repairStreak(); if (r.profile) setUser(r.profile); toast(r.ok ? { ok: false, reason: 'Zanjir tiklandi!' } : r) }
  async function join(e) { e.preventDefault(); const r = await api.joinClass(code); if (r.profile) setUser(r.profile); if (r.ok) setCls(await api.myClass()); toast(r.ok ? { ok: false, reason: `${r.class} sinfiga qo‘shildingiz` } : r) }

  return (
    <div className="flex flex-col gap-6">
      {user.lastWeek && (
        <div className="card p-5 flex flex-wrap items-center gap-4 border-2 border-lime">
          <Icon name="trophy" size={28} />
          <p className="flex-1 min-w-[200px] font-semibold">O‘tgan hafta: {user.lastWeek.rank}-o‘rin. {user.lastWeek.zone === 'up' ? 'Keyingi ligaga o‘tdingiz!' : user.lastWeek.zone === 'down' ? 'Ligangiz pasaydi — bu hafta qaytaramiz.' : 'Ligada qoldingiz.'} {user.lastWeek.reward ? `+${user.lastWeek.reward} tanga` : ''}</p>
          <Link to="/app/league" className="btn-ghost h-11">Ligani ko‘rish</Link>
        </div>
      )}

      <section className={`hero rounded-[28px] p-7 sm:p-9 flex flex-wrap gap-6 items-center relative overflow-hidden ${kid ? 'bg-sky text-white' : band === 'exam' ? 'bg-ink text-white' : 'bg-indigo text-white'}`}>
        <span className="hero-glow" aria-hidden="true"><i /><i /><i /></span>
        {kid && <Koko size={150} className="bob shrink-0" mood="happy" />}
        <div className="relative flex-[999_1_380px] min-w-0 flex flex-col gap-3">
          {kid && <div className="self-start bg-white text-ink rounded-[22px_22px_22px_6px] px-5 py-3 font-kid font-semibold text-lg">Hello, {user.fullName.split(' ')[0]}! Bugun o‘ynaymizmi?</div>}
          <p className="text-sm font-bold uppercase tracking-[.08em] opacity-95">{E.BAND_LABEL[band]} · {user.grade}-sinf{cls ? ` · ${cls.name}` : ''}</p>
          <h1 className={`text-4xl sm:text-5xl font-bold leading-[1.05] ${kid ? 'font-kid' : ''}`}>{kid ? 'O‘ynab o‘rganamiz!' : band === 'exam' ? 'Bugun maqsad sari bir qadam.' : `Salom, ${user.fullName.split(' ')[0]}!`}</h1>
          <div className="flex flex-wrap gap-3 mt-2">
            <Link to={nextHref} className={kid ? 'kid-btn bg-sun text-ink h-14 px-7 text-lg inline-flex items-center' : 'btn-lime h-14 px-6'}>Darsni davom ettirish <Icon name="arrow" /></Link>
            {due > 0 && <Link to="/app/words" className="btn h-12 px-5 bg-white/15 text-white hover:bg-white/25">Takrorlash: {due} ta so‘z</Link>}
          </div>
        </div>
        <DailyGoalCard user={user} todayXp={todayXp} />
      </section>

      <YearCard data={progress} />

      <ActivityCard data={progress} user={user} />

      <PassportCard data={progress} user={user} />

      {band === 'exam' && <IeltsGoalCard data={progress} user={user} />}

      {!kid && <Roadmap user={user} />}

      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
        <section className="card p-6 flex flex-col gap-4" aria-labelledby="streak-h">
          <div className="flex items-center justify-between"><h2 id="streak-h" className="text-xl font-bold">Kunlik zanjir</h2><span className="text-sm text-muted">kuniga 20 XP</span></div>
          <div className="flex items-end gap-3"><Icon name="flame" size={44} className="text-flame" fill="#FDBA74" /><span className="font-display text-6xl font-bold leading-none">{user.streakCount}</span><span className="text-muted mb-1">kun</span></div>
          <div className="flex items-center gap-2 text-sm"><span className="font-semibold">Freeze:</span>{[0, 1].map((i) => <span key={i} className={`w-8 h-8 rounded-lg grid place-items-center ${i < user.streakFreezes ? 'bg-sky-100 text-sky-700' : 'bg-paper text-gray-300'}`}><Icon name="snow" size={16} /></span>)}<Link to="/app/shop" className="ml-auto py-2 text-indigo font-semibold">Sotib olish</Link></div>
          <p className="text-[13px] text-muted">Yubiley: 7 kun +30 · 30 kun +150 va nishon · 100 kun +500 tanga</p>
          {canRepair && <button onClick={repair} className="btn-dark">Zanjirni tiklash · 100 tanga</button>}
        </section>

        <section className="card p-6 flex flex-col gap-4" aria-labelledby="q-h">
          <div className="flex items-center justify-between"><h2 id="q-h" className="text-xl font-bold">Kunlik kvestlar</h2><span className={`chip ${q.claimed ? 'bg-green-100 text-green-800' : 'bg-amber-50 text-amber-800'}`}><Icon name="gift" size={16} />{q.claimed ? 'Olindi' : '+40 XP +20'}</span></div>
          <ul className="flex flex-col gap-3">
            {q.list.map((x) => (
              <li key={x.key} className="flex items-center gap-3">
                <span className={`w-9 h-9 rounded-xl grid place-items-center ${x.done ? 'bg-green-600 text-white' : 'bg-paper text-muted'}`}><Icon name={x.done ? 'check' : 'target'} size={18} /></span>
                <span className="flex-1"><span className="font-semibold block">{x.t}</span><Bar pct={(x.have / x.n) * 100} color={x.done ? '#15803D' : '#4338CA'} h={6} /></span>
                <span className="text-sm font-semibold text-muted">{x.have}/{x.n}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Daraja {lp.level}</h2><span className="text-sm text-muted">{user.xp} XP</span></div>
          <Bar pct={lp.pct} />
          <p className="text-sm text-muted">Keyingi darajaga {lp.need - lp.into} XP. Daraja ko‘tarilganda +{10 * (lp.level + 1)} tanga.</p>
          {band === 'exam' && (
            <div className="border-t border-line pt-4">
              <p className="text-sm text-muted">Ball prognozi (IELTS)</p>
              <p className="font-display text-4xl font-bold">{predicted ?? '—'} <span className="text-base font-medium text-muted">maqsad 7.0</span></p>
              <Link to="/app/exam" className="text-indigo font-semibold text-sm">Mock topshirish →</Link>
            </div>
          )}
        </section>
      </div>

      <AchievementsCard data={progress} user={user} compact />

      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr))]">
        <section className="card p-6 flex flex-col gap-3">
          <h2 className="text-xl font-bold">Uy vazifalari</h2>
          {!cls ? (
            <form onSubmit={join} className="flex flex-col gap-3">
              <p className="text-muted text-sm">Sinfga qo‘shiling — o‘qituvchi bergan kodni kiriting.</p>
              <div className="flex gap-2"><label className="sr-only" htmlFor="jc">Sinf kodi</label><input id="jc" className="input uppercase tracking-widest font-bold" placeholder="SINF KODI" value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn-dark">Qo‘shilish</button></div>
            </form>
          ) : hw.length === 0 ? <p className="text-muted">Hozircha vazifa yo‘q.</p> : hw.map((h) => (
            <div key={h.id} className="flex items-center gap-3 border border-line rounded-2xl p-4">
              <span className="flex-1"><span className="font-semibold block">{h.title}</span><span className="text-sm text-muted">Muddat: {h.due}{h.auto ? ' · avto-vazifa' : ''}</span></span>
              {h.done ? <span className="chip bg-green-100 text-green-800">{h.done.score}%</span> : <Link to={`${nextHref}?hw=${h.id}`} className="btn-indigo h-10 px-4">Bajarish</Link>}
            </div>
          ))}
        </section>
        <section className="card p-6 flex flex-col gap-3">
          <h2 className="text-xl font-bold">Tezkor boshlash</h2>
          <div className="grid grid-cols-2 gap-3">
            {[['learn', 'book', 'Mikro-dars', '5–7 daqiqa'], ['words', 'cards', 'Lug‘at', 'Smart Review'], ...(band === 'kids' ? [['league', 'trophy', 'Liga', 'Haftalik']] : [['duel', 'swords', '1v1 Duel', '60 soniya']]), ...(band === 'exam' ? [['exam', 'pen', 'AI tekshiruv', 'Insho va nutq']] : [['shop', 'bag', 'Do‘kon', 'Tangalar']])].map(([to, ic, t, s]) => (
              <Link key={to} to={'/app/' + to} className="rounded-2xl bg-paper hover:bg-indigo-soft p-4 flex flex-col gap-2 transition"><Icon name={ic} size={24} /><span className="font-semibold">{t}</span><span className="text-[13px] text-muted">{s}</span></Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
