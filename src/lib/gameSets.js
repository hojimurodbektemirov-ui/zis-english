// O'yin to'plamlari ombori: Pick a Number savollari va Spin the Wheel ro'yxatlari.
// Har o'zgarish avval shu brauzerga, keyin (hisobga kirilgan bo'lsa) serverga yoziladi. Internet uzilsa,
// yozuv `dirty` bo'lib qoladi va keyingi safar yuboriladi.
// Yozuv: { id, title, data, dirty?, gone? (o'chirilgan, server hali bilmaydi), adopt? (kirishdan oldin yozilgan nusxa) }
// Holat: guest | loading | saving | saved | error

// Yuborilmagan o'zgarish serverdagidan ustun. Serverda yo'q, lekin o'zgarmagan yozuv boshqa qurilmada o'chirilgan.
export function mergeSets(server, local) {
  const mine = new Map(local.map((i) => [i.id, i]))
  const known = new Set(server.map((s) => s.id))
  return [
    ...server.map((s) => (mine.get(s.id)?.dirty ? mine.get(s.id) : s)),
    ...local.filter((i) => !known.has(i.id) && (i.dirty || (i.adopt && !server.length))).map(({ adopt, ...i }) => ({ ...i, dirty: true })),
  ]
}

// remote: { list(), save(item), remove(id) } yoki null (mehmon). initial(): brauzerda hali ombor yo'q bo'lsa,
// sample(): ro'yxat butunlay bo'sh qolganda ko'rinadigan namuna (serverga faqat tahrirlansa yuboriladi)
export function createStore({ key, remote = null, storage, sample = () => [], initial = sample, delay = 900 }) {
  const read = () => { try { const d = JSON.parse(storage.getItem(key)); return Array.isArray(d) && d.every((i) => i?.id && (i.gone || i.data)) ? d : null } catch (e) { return null } }
  const subs = new Set()
  let all = read() ?? initial()
  let snap, state = remote ? 'loading' : 'guest', loaded = false, busy = null, timer = null
  const emit = () => { snap = { items: all.filter((i) => !i.gone), state }; subs.forEach((f) => f()) }
  const set = (next) => { all = next; try { storage.setItem(key, JSON.stringify(all)) } catch (e) {} emit() }
  const status = (s) => { state = s; emit() }
  const filled = (next) => (next.some((i) => !i.gone) ? next : [...next, ...(all.some((i) => i.sample) ? all.filter((i) => i.sample) : sample())])
  emit()

  async function run() {
    if (!loaded) {
      const server = await remote.list()
      set(filled(mergeSets(server, all)))
      loaded = true
    }
    let failed = false
    for (const item of all.filter((i) => i.dirty)) {
      try {
        await (item.gone ? remote.remove(item.id) : remote.save(item))
        // Yuborilayotganda yana o'zgargan bo'lsa (boshqa obyekt) — dirty qoladi
        set(item.gone ? all.filter((i) => i !== item) : all.map((i) => { if (i !== item) return i; const { dirty, ...clean } = i; return clean }))
      } catch (e) { failed = true }
    }
    if (failed) throw new Error('save')
  }
  function flush() {
    clearTimeout(timer)
    if (!remote) return Promise.resolve()
    if (busy) return busy
    status(loaded ? 'saving' : 'loading')
    let ok = true
    busy = run().catch(() => { ok = false }).then(() => {
      busy = null
      status(ok ? 'saved' : 'error')
      if (ok && all.some((i) => i.dirty)) later()
    })
    return busy
  }
  function later() { if (!remote) return; clearTimeout(timer); status('saving'); timer = setTimeout(flush, delay) }

  return {
    get: () => snap,
    subscribe: (f) => { subs.add(f); return () => subs.delete(f) },
    save({ id, title, data }) {
      const row = { id, title, data, ...(remote && { dirty: true }) }
      set(all.some((i) => i.id === id) ? all.map((i) => (i.id === id ? row : i)) : [...all, row]); later()
    },
    remove(id) {
      const next = remote ? all.map((i) => (i.id === id ? { id, gone: true, dirty: true } : i)) : all.filter((i) => i.id !== id)
      set(filled(next)); later()
    },
    // Boshqa qurilmadagi o'zgarishlarni olish: sahifa ochilganda va unga qaytilganda
    refresh() { if (!busy) loaded = false; return flush() },
    flush: () => (all.some((i) => i.dirty) ? flush() : Promise.resolve()),
  }
}
