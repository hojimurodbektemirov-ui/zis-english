import { useEffect, useSyncExternalStore } from 'react'
import { api } from './api.js'
import { createStore } from './gameSets.js'

const stores = new Map()
const keyOf = (kind, id) => `zis-saved-${kind}:${id || 'guest'}`

// O'qituvchi kirishdan oldin shu brauzerda yozgan yozuvlar hisobiga ko'chadi (hisobi bo'sh bo'lsa).
// O'quvchiga ko'chirilmaydi: sinf kompyuterida ustozning ro'yxati va javoblari o'quvchi hisobiga tushmasin.
function adopted(kind, user, legacy) {
  if (!['teacher', 'admin'].includes(user.role)) return []
  let rows = null
  try { rows = JSON.parse(localStorage.getItem(keyOf(kind))) } catch (e) {}
  return (Array.isArray(rows) ? rows : legacy()).filter((r) => r?.data && !r.sample).map(({ title, data }) => ({ id: crypto.randomUUID(), title, data, adopt: true }))
}

// legacy(): eski kalitdagi yozuvlar; sample(): hech narsa bo'lmaganda ko'rinadigan namuna
export function useGameSets(kind, user, { legacy = () => [], sample = () => [] } = {}) {
  const key = keyOf(kind, user?.id)
  if (!stores.has(key)) {
    const initial = () => { const mine = user ? adopted(kind, user, legacy) : legacy(); return mine.length ? mine : sample() }
    stores.set(key, createStore({
      key, storage: localStorage, initial, sample,
      remote: user ? { list: () => api.gameSets(user.id, kind), save: (i) => api.saveGameSet(user.id, kind, i), remove: (id) => api.removeGameSet(id) } : null,
    }))
  }
  const store = stores.get(key)
  const { items, state } = useSyncExternalStore(store.subscribe, store.get)
  useEffect(() => {
    store.refresh()
    const on = () => (document.visibilityState === 'visible' ? store.refresh() : store.flush())
    document.addEventListener('visibilitychange', on)
    return () => { document.removeEventListener('visibilitychange', on); store.flush() }
  }, [store])
  return { items, state, save: store.save, remove: store.remove, refresh: store.refresh }
}
