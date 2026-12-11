import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon, UserAvatar } from './ui.jsx'

// Profil: avatar tanlash. Ochilganlari bosiladi, yopiqlari do'konga yo'naltiradi. Adminga hammasi ochiq.
export default function AvatarPicker() {
  const { user, setUser, toast } = useApp()
  const [busy, setBusy] = useState(null)
  const current = E.avatarOf(user).id
  async function pick(id) {
    setBusy(id)
    try { setUser(await api.setAvatar(id)); toast({ ok: false, reason: 'Avatar o‘zgardi' }) }
    catch (e) { toast({ ok: false, reason: e.message }) }
    finally { setBusy(null) }
  }
  const groups = ['free', 'basic', 'epic'].map((t) => [t, E.AVATARS.filter((a) => a.tier === t)])
  return (
    <section className="card p-6 flex flex-col gap-5" aria-labelledby="av-h">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar u={user} size={64} />
        <div className="flex-1 min-w-[200px]">
          <h2 id="av-h" className="text-xl font-bold">Avatar va ramka</h2>
          <p className="text-sm text-muted">{user.role === 'admin' ? 'Admin sifatida barcha oddiy va noyob avatarlar sizga ochiq.' : 'Oddiy va noyob avatarlar do‘konda ochiladi. Noyob to‘plam oddiylarni ham ochadi.'}</p>
        </div>
      </div>
      {groups.map(([t, list]) => (
        <div key={t} className="flex flex-col gap-2">
          <h3 className="font-bold text-[15px]">{E.AVATAR_TIER_LABEL[t]}{t === 'epic' && <span className="text-muted font-normal"> · aylanuvchi nurli ramka</span>}</h3>
          <ul className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(96px,1fr))]">
            {list.map((a) => {
              const open = E.avatarUnlocked(user, a), on = current === a.id
              return (
                <li key={a.id}>
                  {open ? (
                    <button type="button" onClick={() => pick(a.id)} disabled={on || !!busy} aria-pressed={on}
                      className={`w-full rounded-2xl border-2 p-3 flex flex-col items-center gap-2 transition ${on ? 'border-indigo bg-indigo-soft' : 'border-line bg-white hover:border-ink'}`}>
                      <UserAvatar u={{ ...user, avatar: a.id }} size={52} />
                      <span className="text-[13px] font-semibold text-center leading-tight">{a.name}</span>
                      {on && <span className="text-[12px] text-indigo font-bold flex items-center gap-1"><Icon name="check" size={12} />Tanlangan</span>}
                    </button>
                  ) : (
                    <Link to="/app/shop" className="w-full rounded-2xl border-2 border-dashed border-line p-3 flex flex-col items-center gap-2 opacity-70 hover:opacity-100" aria-label={`${a.name} — yopiq, do‘konda ochish`}>
                      <span className="relative"><span className="grayscale opacity-60 block"><UserAvatar u={{ ...user, role: 'admin', avatar: a.id }} size={52} /></span><span className="absolute -right-1 -bottom-1 w-6 h-6 rounded-full bg-ink text-white grid place-items-center"><Icon name="lock" size={12} /></span></span>
                      <span className="text-[13px] font-semibold text-center leading-tight">{a.name}</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}
