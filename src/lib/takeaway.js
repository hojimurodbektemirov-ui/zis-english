// Language Takeaway mantig'i: savol va matndagi parafrazani topish, javobni tekshirish
const STOP = new Set('a an the of to in on at it is are was were be that this they their'.split(' '))
export const tokens = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) || []
const content = (s) => tokens(s).filter((w) => !STOP.has(w))
const has = (text, phrase) => text.toLowerCase().includes(phrase.toLowerCase())

// Savoldagi ibora bilan farq qiladigan so'zlarning kamida 60% i yozilsa — to'g'ri. Butun gapni ko'chirish qabul qilinmaydi.
export function matches(answer, expected, question) {
  const a = tokens(answer)
  if (!a.length || a.length > tokens(expected).length + 6) return false
  const q = new Set(tokens(question))
  const all = content(expected), fresh = all.filter((w) => !q.has(w))
  const need = fresh.length ? fresh : all
  return need.filter((w) => a.includes(w)).length / need.length >= 0.6
}

// Juftliklarni savol raqami, savol gapi va matndagi joyi bilan boyitadi. lines: [[belgi, matn], …]
export function takeawayRows(pairs, questions, lines) {
  return pairs.map(([q, t, uz, opposite]) => {
    const inText = questions.findIndex((x) => has(x.text || x.prompt, q))
    const key = questions.findIndex((x) => x.options && has(x.options[x.answer], q)) // sarlavhalar ro'yxati umumiy — to'g'ri javobli savol olinadi
    const n = inText >= 0 ? inText : key >= 0 ? key : questions.findIndex((x) => x.options?.some((o) => has(o, q)))
    const Q = questions[n]
    const line = lines.findIndex(([, text]) => has(text, t))
    return { q, t, uz, opposite: !!opposite, n, sentence: !Q ? '' : inText >= 0 ? Q.text || Q.prompt : Q.options.find((o) => has(o, q)), line }
  })
}

// Lug'atdagi izoh: "= many people" / "≠ many people". Writing bo'limi takeaway so'zlarini shu belgidan taniydi.
export const toWord = (r) => ({ en: r.t, uz: r.uz, def: `${r.opposite ? '≠' : '='} ${r.q}` })
export const isSynonym = (w) => (w.def || '').startsWith('= ')
export const usedIn = (essay, phrase) => ` ${tokens(essay).join(' ')} `.includes(` ${tokens(phrase).join(' ')} `)
