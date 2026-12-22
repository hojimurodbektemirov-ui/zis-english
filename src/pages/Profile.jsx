import { useEffect, useState } from 'react'
import { useApp } from '../App.jsx'
import { Link } from 'react-router-dom'
import { api, MODE } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Stat, Tile, UserAvatar } from '../components/ui.jsx'
import AvatarPicker from '../components/AvatarPicker.jsx'
import Roadmap from '../components/Roadmap.jsx'
import { PassportCard, YearCard } from '../components/Journey.jsx'
import { ActivityCard, AchievementsCard, IeltsGoalCard, useProgressData } from '../components/Progress.jsx'

const BADGES = { streak30: '30 kunlik zanjir', streak100: '100 kunlik zanjir', diamond_top3: 'Olmos ligasi Top-3' }

export default function Profile() {
  const { user, setUser, toast } = useApp()
  const [name, setName] = useState(user.fullName)
  const teacher = user.role === 'teacher'
  const lp = E.levelProgress(user.xp || 0)
  const progress = useProgressData(E.EARNS_XP(user.role) ? user : null)
  useEffect(() => { if (progress && location.hash === '#yutuqlar') document.getElementById('yutuqlar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [progress])
  async function save(e) { e.preventDefault(); const u = await api.updateProfile({ fullName: name }); setUser(u); toast({ ok: false, reason: 'Saqlandi' }) }
  async function reset() { if (!confirm('Demo ma’lumotlari boshlang‘ich holatga qaytariladi. Davom etasizmi?')) return; await api.resetDemo(); location.href = import.meta.env.BASE_URL }
  return (
    <div className="flex flex-col gap-6 max-w-[880px]">
      <div className={`flex items-center gap-5 flex-wrap ${teacher ? 'tp-board !flex-row' : ''}`}>
        <UserAvatar u={user} size={teacher ? 104 : 80} />
        <div className="min-w-0"><h1 className={teacher ? 'tp-name is-text' : 'text-4xl font-bold'}>{user.fullName}</h1><p className={teacher ? 'mt-2 text-[17px]' : 'text-muted'}>{user.login || (user.email || '').split('@')[0]} · {{ student: 'O‘quvchi', teacher: 'O‘qituvchi', parent: 'Ota-ona', admin: 'Admin' }[user.role]}{user.grade ? ` · ${user.grade}-sinf` : ''}</p></div>
      </div>
      {user.role === 'student' && (
        <>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]">
            <Stat label="Daraja" value={lp.level} sub={`${user.xp} XP jami`} />
            <Stat label="Zanjir" value={`${user.streakCount} kun`} sub={`Freeze: ${user.streakFreezes}/2`} />
            <Stat label="Tangalar" value={user.coins} />
            <Stat label="Liga" value={E.TIERS[user.leagueTier - 1].name} />
          </div>
          <div id="yutuqlar" className="scroll-mt-24"><AchievementsCard data={progress} user={user} /></div>
          <YearCard data={progress} />
          <ActivityCard data={progress} user={user} />
          <PassportCard data={progress} user={user} />
          {E.bandOf(user.grade) === 'exam' && <IeltsGoalCard data={progress} user={user} />}
          <Roadmap user={user} />
          <section className="card p-6 flex flex-col gap-3">
            <h2 className="text-xl font-bold">Ota-ona uchun kod</h2>
            <p className="text-muted">Ota-onangiz shu kodni o‘z hisobida kiritsa, haftalik hisobotlaringizni ko‘radi.</p>
            <p className="font-display text-3xl font-bold tracking-[.2em]">{user.parentCode}</p>
          </section>
          <section className="card p-6"><h2 className="text-xl font-bold mb-3">Nishonlar</h2>{(user.badges || []).length === 0 ? <p className="text-muted">Hali nishon yo‘q. 30 kunlik zanjir — birinchi nishon!</p> : <div className="flex flex-wrap gap-2">{user.badges.map((b, i) => <span key={i} className="chip bg-lime">{BADGES[b] || b}</span>)}</div>}</section>
        </>
      )}
      {E.isStaff(user.role) && (
        <>
          {teacher ? (
            <div className="tp-tiles">
              <Tile c="violet" icon="bolt" label="Daraja" value={lp.level} sub={`${user.xp || 0} XP jami`} />
              <Tile c="coral" icon="flame" label="Zanjir" value={`${user.streakCount || 0} kun`} sub={`Freeze: ${user.streakFreezes || 0}/2`} />
              <Tile c="sun" icon="coin" label="Tangalar" value={user.coins || 0} sub="do‘konda sarflanadi" />
              <Tile c="blue" icon="trophy" label="Liga" value={E.TIERS[(user.leagueTier || 1) - 1].name} sub="Ustozlar va adminlar ligasi" />
            </div>
          ) : <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))]">
            <Stat label="Daraja" value={lp.level} sub={`${user.xp || 0} XP jami`} />
            <Stat label="Zanjir" value={`${user.streakCount || 0} kun`} sub={`Freeze: ${user.streakFreezes || 0}/2`} />
            <Stat label="Tangalar" value={user.coins || 0} />
            <Stat label="Liga" value={E.TIERS[(user.leagueTier || 1) - 1].name} sub="Ustozlar va adminlar ligasi" />
          </div>}
          <AchievementsCard data={progress} user={user} />
          <YearCard data={progress} />
          <ActivityCard data={progress} user={user} />
          <PassportCard data={progress} user={user} />
          <p className="text-sm text-muted">XP darslar, IELTS/CEFR darslari, o‘yinlar, duel, uy vazifasi berish va kupon so‘rovlarini ko‘rib chiqish uchun yoziladi. <Link to="/app/rating" className="text-indigo font-semibold">Umumiy reyting</Link></p>
          {(user.badges || []).length > 0 && <section className="card p-6"><h2 className="text-xl font-bold mb-3">Nishonlar</h2><div className="flex flex-wrap gap-2">{user.badges.map((b, i) => <span key={i} className="chip bg-lime">{BADGES[b] || b}</span>)}</div></section>}
        </>
      )}
      {user.role !== 'student' && user.parentCode && (
        <section className="card p-6 flex flex-col gap-2">
          <h2 className="text-xl font-bold">Telegram eslatmalari</h2>
          <p className="text-muted">Platforma botiga <strong>/start {user.parentCode}</strong> yuboring — hisobotlar Telegramga keladi.</p>
        </section>
      )}
      {user.role === 'student' && <p className="text-sm text-muted -mt-3">Shu kodni platforma Telegram botiga <strong>/start {user.parentCode}</strong> deb yuborsangiz, zanjir eslatmalari Telegramga keladi.</p>}
      {user.role !== 'parent' && <AvatarPicker />}
      <form onSubmit={save} className="card p-6 flex flex-col gap-3">
        <h2 className="text-xl font-bold">Ma’lumotlar</h2>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Ism familiya<input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <button className="btn-dark self-start">Saqlash</button>
      </form>
      {MODE === 'demo' && <button onClick={reset} className="btn-ghost self-start">Demo ma’lumotlarini tiklash</button>}
    </div>
  )
}
