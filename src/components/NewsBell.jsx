import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import { newsList, createReadStore } from '../lib/news.js'
import { GAME_TEXT } from '../data/gameText.js'
import { Icon } from './ui.jsx'

const stores = new Map()
function storeOf(userId) {
  const key = 'zis-news-read:' + (userId || 'guest')
  if (!stores.has(key)) {
    const store = createReadStore({ key, storage: localStorage, remote: userId ? { load: () => api.newsRead(), save: (ids) => api.saveNewsRead(ids) } : null })
    stores.set(key, store)
    store.sync()
  }
  return stores.get(key)
}

// Sarlavhadagi yangiliklar: qo'ng'iroqcha (+1, +2 …) va yonida "barchasini o'qilgan qilish" (ikki ptichka)
export default function NewsBell({ lang = 'uz' }) {
  const { user } = useApp()
  const L = GAME_TEXT[lang].news
  const store = storeOf(user?.id)
  const read = useSyncExternalStore(store.subscribe, store.get)
  const list = useMemo(() => newsList(), [])
  const fresh = list.filter((n) => !read.includes(n.id))
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const bell = useRef(null)
  const readAll = () => { store.mark(list.map((n) => n.id)); bell.current?.focus() } // tugma yo'qoladi, fokus qo'ng'iroqchada qoladi
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); bell.current?.focus() } }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="relative flex shrink-0" ref={ref} lang={lang}>
      <button ref={bell} onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog" title={L.title} aria-label={fresh.length ? L.unread(fresh.length) : L.title} className="relative w-10 h-10 rounded-xl grid place-items-center text-muted hover:text-ink hover:bg-paper">
        <Icon name="bell" size={20} />
        {fresh.length > 0 && <span key={fresh.length} aria-hidden="true" className="news-badge pop">+{fresh.length}</span>}
      </button>
      {fresh.length > 0 && (
        <button onClick={readAll} title={L.readAll} aria-label={L.readAll} className="hidden sm:grid w-10 h-10 rounded-xl place-items-center text-muted hover:text-ink hover:bg-paper"><Icon name="checks" size={20} /></button>
      )}
      {open && (
        <div role="dialog" aria-label={L.title} className="fixed inset-x-3 top-[72px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 z-40 sm:w-[380px] card text-ink shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 min-h-[56px] pl-5 pr-3 py-2 border-b border-line">
            <p className="font-bold">{L.title}</p>
            {fresh.length > 0 && <button onClick={readAll} className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-sm font-semibold text-indigo hover:bg-paper"><Icon name="checks" size={18} />{L.readAll}</button>}
          </div>
          {list.length === 0 && <p className="px-5 py-8 text-center text-muted">{L.empty}</p>}
          <ul className="max-h-[min(440px,65vh)] overflow-y-auto overscroll-contain">
            {list.map((n) => {
              const isNew = !read.includes(n.id)
              return (
                <li key={n.id} className="border-b border-line last:border-0">
                  <Link to={n.to} onClick={() => { store.mark([n.id]); setOpen(false) }} className="flex gap-3 px-5 py-3.5 hover:bg-paper focus-visible:-outline-offset-2">
                    <span aria-hidden="true" className="text-2xl leading-8">{n.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className={`block text-[15px] leading-snug ${isNew ? 'font-bold' : 'font-medium text-muted'}`}>{n.title[lang]}</span>
                      <span className="block text-[13px] text-muted mt-0.5">{n.text[lang]}</span>
                    </span>
                    <span className="shrink-0 flex flex-col items-end gap-1.5 text-[13px] text-muted">
                      {n.date.slice(8)}.{n.date.slice(5, 7)}
                      {isNew ? <span className="rounded-full bg-indigo text-white text-[11px] font-bold px-2 py-0.5">{L.fresh}</span> : <Icon name="checks" size={16} />}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
