import { NEWS } from '../data/news.js'
import { READING_EX } from '../data/practice/reading.js'
import { LISTENING_EX } from '../data/practice/listening.js'
import { GRAMMAR } from '../data/practice/grammar.js'
import { VOCAB_EX } from '../data/practice/words.js'

// Yangiliklar ro'yxati va "o'qildi" belgilari. Belgilar avval shu brauzerga, hisobga kirilgan bo'lsa hisobga ham yoziladi.
const PRACTICE = [['reading', 'Reading', READING_EX], ['listening', 'Listening', LISTENING_EX], ['grammar', 'Grammar', GRAMMAR], ['vocabulary', 'Vocabulary', VOCAB_EX]]
const DAYS = 60 // eskirgan yangilik ro'yxatdan tushadi: yangi o'quvchini "+40" kutib olmasin
const MAX = 20
const KEEP = 40 // saqlanadigan belgilar soni (hisob ma'lumoti kichik qolishi uchun), MAX dan katta bo'lishi shart

const same = (s) => ({ en: s, ru: s, uz: s })
const fromPractice = () => PRACTICE.flatMap(([section, label, list]) => list.filter((x) => x.added).map((x) => ({
  id: 'p-' + x.id, date: x.added, emoji: x.emoji, to: `/practice/${section}/${x.id}`, title: same(x.title), text: same([label, x.level].filter(Boolean).join(' · ')),
})))

export function newsList(now = Date.now(), items = [...fromPractice(), ...NEWS]) {
  const from = new Date(now - DAYS * 864e5).toISOString().slice(0, 10)
  return items.filter((n) => n.date >= from).sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX)
}
export const mergeRead = (a, b) => [...new Set([...a, ...b])].slice(-KEEP)

// remote: { load(): Promise<string[]>, save(ids) } yoki null (mehmon). Server ishlamasa, belgilar shu brauzerda qoladi.
export function createReadStore({ key, storage, remote = null }) {
  const subs = new Set()
  let ids = []
  try { const d = JSON.parse(storage.getItem(key)); if (Array.isArray(d)) ids = d.filter((x) => typeof x === 'string') } catch (e) {}
  const set = (next) => { ids = next; try { storage.setItem(key, JSON.stringify(ids)) } catch (e) {} subs.forEach((f) => f()) }
  let queue = Promise.resolve()
  // Serverdagi belgilar bilan birlashtirib yoziladi: boshqa qurilmada o'qilgani yo'qolmaydi
  const sync = () => {
    if (!remote) return queue
    queue = queue.then(async () => {
      const server = await remote.load()
      const all = mergeRead(server, ids)
      if (all.length !== ids.length || all.some((i) => !ids.includes(i))) set(all)
      if (all.some((i) => !server.includes(i))) await remote.save(all)
    }).catch(() => {})
    return queue
  }
  return {
    get: () => ids,
    subscribe: (f) => { subs.add(f); return () => subs.delete(f) },
    mark(more) { if (more.every((i) => ids.includes(i))) return queue; set(mergeRead(ids, more)); return sync() },
    sync,
  }
}
