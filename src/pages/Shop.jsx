import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import * as E from '../lib/engine.js'
import { Icon, UserAvatar } from '../components/ui.jsx'

const ICON = { freeze: 'snow', xp2: 'bolt', avatar: 'user', epic: 'star', hw_coupon: 'book', ai_pro: 'pen', gift: 'gift' }
const STATUS = { done: ['Olindi', 'bg-green-100 text-green-800'], pending: ['Tasdiq kutilmoqda', 'bg-amber-100 text-amber-900'], approved: ['Tasdiqlandi', 'bg-green-100 text-green-800'], rejected: ['Rad etildi, tanga qaytdi', 'bg-red-100 text-red-800'] }

export default function Shop() {
  const { user, setUser, toast } = useApp()
  const [mine, setMine] = useState([]); const [busy, setBusy] = useState(null)
  useEffect(() => { api.purchases().then(setMine) }, [])
  const boostLeft = user.xp2Until ? Math.max(0, Math.round((Date.parse(user.xp2Until) - Date.now()) / 60000)) : 0

  async function buy(id) {
    setBusy(id); const r = await api.buy(id); setBusy(null)
    if (r.profile) setUser(r.profile)
    toast(r.ok ? { ok: false, reason: r.status === 'pending' ? 'Buyurtma yuborildi — o‘qituvchi tasdiqlaydi' : 'Sotib olindi!' } : r)
    setMine(await api.purchases())
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="eyebrow">Narxlar haftalik o‘rtacha daromadga (~350 tanga) moslangan</p><h1 className="text-4xl font-bold">Virtual do‘kon</h1></div>
        <span className="chip bg-amber-50 text-amber-900 h-12 px-5 text-lg"><Icon name="coin" />{user.coins} tanga</span>
      </div>
      {boostLeft > 0 && <div className="rounded-2xl bg-lime px-5 py-4 font-semibold flex items-center gap-2"><Icon name="bolt" />2x XP faol — yana {boostLeft} daqiqa</div>}
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {E.SHOP.map((it) => {
          const afford = user.coins >= it.price
          const looks = it.id === 'avatar' ? E.AVATARS.filter((a) => a.tier === 'basic') : it.id === 'epic' ? E.AVATARS.filter((a) => a.tier === 'epic') : null
          const owned = looks && E.avatarUnlocked(user, looks[0])
          return (
            <div key={it.id} className="card p-6 flex flex-col gap-3">
              <span className={`w-14 h-14 rounded-2xl grid place-items-center ${it.id === 'epic' ? 'bg-fuchsia-100 text-fuchsia-700' : it.approval ? 'bg-teal-soft text-teal' : 'bg-indigo-soft text-indigo'}`}><Icon name={ICON[it.id]} size={26} /></span>
              <h2 className="font-bold text-lg leading-snug">{it.name}</h2>
              <p className="text-sm text-muted">{it.note}{it.id === 'freeze' ? ` · sizda ${user.streakFreezes}/2` : ''}</p>
              {looks && <div className="flex flex-wrap gap-2 py-1" aria-label={`${looks.length} xil ko‘rinish`}>{looks.map((a) => <UserAvatar key={a.id} u={{ ...user, role: 'admin', avatar: a.id }} size={34} />)}</div>}
              <p className="text-[13px] text-muted">{looks ? `${looks.length} xil ko‘rinish · ` : ''}≈ {Math.max(1, Math.round(it.price / 50))} kunlik faollik</p>
              {owned ? <Link to="/app/profile" className="mt-auto btn-dark"><Icon name="check" size={18} />{user.role === 'admin' ? 'Admin: hammasi ochiq — tanlash' : 'Sizda bor — tanlash'}</Link> :
              <button onClick={() => buy(it.id)} disabled={!afford || busy === it.id} className={`mt-auto ${afford ? 'btn-dark' : 'btn-ghost'}`}><Icon name="coin" size={18} />{it.price}</button>}
            </div>
          )
        })}
      </div>
      <section className="card p-6">
        <h2 className="text-xl font-bold mb-3">Xaridlarim</h2>
        {mine.length === 0 ? <p className="text-muted">Hali xarid yo‘q.</p> : (
          <ul className="flex flex-col divide-y divide-line">
            {[...mine].reverse().map((p) => { const it = E.SHOP.find((s) => s.id === p.itemId); const [t, c] = STATUS[p.status]; return (
              <li key={p.id} className="py-3 flex flex-wrap items-center gap-3"><span className="flex-1 min-w-[200px] font-semibold">{it?.name}</span><span className="text-sm text-muted">{new Date(p.at).toLocaleDateString('uz-UZ')}</span><span className={`chip ${c}`}>{t}</span></li>
            ) })}
          </ul>
        )}
      </section>
    </div>
  )
}
