// Xatolar daftari: mashqlardagi xato savol va so'zlar shu yerga yig'iladi.
// shortcut: faqat shu brauzerda saqlanadi; boshqa qurilmada ham kerak bo'lsa lib/news.js dagi kabi serverga sinxron qilinadi
const KEY = 'zis-mistakes', MAX = 300

export function createMistakes(storage, key = KEY) {
  const list = () => { try { const v = JSON.parse(storage.getItem(key)); return Array.isArray(v) ? v : [] } catch (e) { return [] } }
  const save = (l) => { try { storage.setItem(key, JSON.stringify(l.slice(0, MAX))) } catch (e) {} }
  // har xato qayta tushganda tepaga chiqadi va hisobi oshadi
  function add(items, now = Date.now()) {
    const l = list()
    for (const it of items.filter(Boolean)) {
      const k = l.findIndex((x) => x.key === it.key)
      const prev = k >= 0 ? l.splice(k, 1)[0] : null
      l.unshift({ ...it, n: (prev ? prev.n : 0) + 1, at: now })
    }
    save(l)
  }
  const remove = (keys) => { const s = new Set([].concat(keys)); save(list().filter((x) => !s.has(x.key))) }
  return { list, add, remove, clear: () => save([]) }
}

const noStorage = { getItem: () => null, setItem() {} }
export const mistakes = createMistakes(typeof localStorage === 'undefined' ? noStorage : localStorage)

export const questionKey = (q) => 'q:' + q.text + (q.options ? '|' + q.options.join('/') : '')
export function questionMistake(q, mine, from) {
  const { type, text, options, answer, accept, explain } = q
  return { key: questionKey(q), kind: 'q', q: { type, text, options, answer, accept, explain }, mine: mine ?? null, from }
}
export const cleanWord = (w) => String(w).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z' -]/g, '').replace(/^['-]+|['-]+$/g, '').trim()
export function wordMistake(w, from) { const word = cleanWord(w); return word ? { key: 'w:' + word, kind: 'w', w: word, from } : null }

export const herePath = () => (typeof location === 'undefined' ? '/' : location.pathname)
const SOURCES = [[/movies/, 'Movie Dictation'], [/practice\/types/, 'Savol turi'], [/spelling/, 'Spelling'], [/vocab/, 'Vocab Tests'], [/stories/, 'Stories'], [/ielts/, 'IELTS'], [/cefr/, 'CEFR'], [/exam/, 'Imtihon'], [/practice/, 'Practice'], [/lesson|class|learn/, 'Dars']]
export const sourceName = (path) => (SOURCES.find(([r]) => r.test(path)) || [null, 'Mashq'])[1]
