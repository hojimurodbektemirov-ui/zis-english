// Movie Dictation: harfma-harf yozish qoidalari (sof funksiyalar — testlanadi)
export const isLetter = (c) => /[a-z0-9']/i.test(c)
export const sameChar = (want, got) => want.toLowerCase() === String(got).toLowerCase() || (want === "'" && /[’‘`]/.test(got))
// probel va tinish belgilarini o'tkazib, keyingi yoziladigan harf indeksi
export function skipToLetter(text, pos) { while (pos < text.length && !isLetter(text[pos])) pos++; return pos }
export const wordKey = (w) => String(w).replace(/[^a-z']/gi, '').toLowerCase()
export function wordAt(text, i) {
  let a = i, b = i
  while (a > 0 && text[a - 1] !== ' ') a--
  while (b < text.length && text[b] !== ' ') b++
  return wordKey(text.slice(a, b))
}
export function accuracy(text, errors, hints) {
  const n = [...text].filter(isLetter).length
  return n ? Math.max(0, Math.round(((n - errors - Math.min(hints, n)) / n) * 100)) : 0
}
