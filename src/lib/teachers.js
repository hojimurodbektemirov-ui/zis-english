// Ustozlarni ro'yxat bilan qo'shish: har qatorda "Ism Familiya  login  parol".
// Jadvaldan (Excel, Word, Telegram) nusxa olingan matn ham bo'ladi: ustunlar tab, | yoki bo'shliq bilan ajratilgan.
// Oxirgi so'z — parol, undan oldingisi — login, qolgani — ism. Tekshiruv serverdagi bilan bir xil (0003_logins.sql).
export const MAX_TEACHERS = 60
const LOGIN_RE = /^[a-z0-9._-]{3,32}$/
const HEADER_RE = /^(ustoz|ism|f\.?\s*i\.?\s*o|name)\b.*\blogin\b/i

export function parseTeacherList(text) {
  const rows = [], errors = [], seen = new Set()
  String(text).split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/\|/g, ' ').trim()
    if (!line || HEADER_RE.test(line)) return
    const parts = line.split(/\s+/)
    const n = i + 1
    if (parts.length < 3) return errors.push({ line: n, reason: 'Ism, login va parol kerak' })
    const password = parts.pop(), login = parts.pop().toLowerCase(), fullName = parts.join(' ')
    if (!LOGIN_RE.test(login)) return errors.push({ line: n, reason: `“${login}” — login 3–32 belgi: lotin harflari, raqam, . _ -` })
    if (password.length < 6) return errors.push({ line: n, reason: `${login}: parol kamida 6 belgi` })
    if (seen.has(login)) return errors.push({ line: n, reason: `${login}: ro‘yxatda ikki marta` })
    seen.add(login); rows.push({ fullName, login, password })
  })
  if (rows.length > MAX_TEACHERS) errors.push({ line: 0, reason: `Bir martada ${MAX_TEACHERS} tagacha ustoz qo‘shiladi` })
  return { rows: rows.slice(0, MAX_TEACHERS), errors }
}
