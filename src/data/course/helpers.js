// Dars kontenti uchun qisqa yordamchilar. Savollar ExamKit/QuizBlock formatida.
// M — test: to'g'ri javob birinchi yoziladi, keyin joyi savol matniga qarab barqaror aralashtiriladi
// (har safar bir xil — natija tarixida chalkashlik bo'lmaydi).
const norm = (s) => s.trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ')
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export function M(text, options, explain = '') {
  const k = hash(text) % options.length
  const opts = [...options.slice(1, k + 1), options[0], ...options.slice(k + 1)]
  return { type: 'mcq', text, options: opts, answer: k, explain }
}
export const G = (text, accept, explain = '') => ({ type: 'gap', text, accept: (Array.isArray(accept) ? accept : [accept]).map(norm), explain })
export const T = (text, answer, explain = '') => ({ type: 'tfng', text, answer, explain })

// Dars: { id, title, kind, minutes, intro, points:[{h, t, ex:[]}], vocab:[[en, uz]], tips:[], passage?, practice:[] }
export const L = (id, title, kind, o) => ({ id, title, kind, minutes: o.minutes || 15, ...o })
