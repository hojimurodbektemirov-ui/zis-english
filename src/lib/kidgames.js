// 1–4-sinf o'yinlari ro'yxati va hisob-kitobi (KidGames sahifasi va testlar ishlatadi).
// Yulduzlar brauzerda: localStorage 'zis-kgames-v1' = { "<unitId>:<o'yin>": 0..3 }
export const GAMES = [
  ['memory', '🃏', 'Xotira kartalari', 'Rasm va so‘z juftini toping'],
  ['balloons', '🎈', 'Sharlarni yorish', 'Eshiting va to‘g‘ri sharni bosing'],
  ['whack', '🐹', 'Tez top!', 'Chiqqan rasmni tez bosing'],
  ['letters', '🔤', 'Harf terish', 'Harflardan so‘z yasang'],
  ['speak', '🎤', 'Gapir!', 'So‘zni ovoz chiqarib ayting'],
  ['sing', '🎵', 'Qo‘shiq aytamiz', 'Chantni kuylang, so‘zni toping'],
]
const KEY = 'zis-kgames-v1'
export function loadStars() { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
export function saveStars(k, n) { const s = loadStars(); if ((s[k] || 0) < n) { s[k] = n; try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {} } }
// Harf terish faqat bitta so'zli (3–9 harf) so'zlar bilan; kamida 3 tasi bo'lsa o'yin chiqadi
export const singleWords = (ws) => ws.filter((w) => /^[a-z]{3,9}$/i.test(w.en))
export const playable = (u, g) => g !== 'letters' || singleWords(u.words).length >= 3
export const memoryStars = (moves, pairs) => (moves <= pairs + 3 ? 3 : moves <= pairs * 2 ? 2 : 1)
export const whackStars = (score) => (score >= 10 ? 3 : score >= 6 ? 2 : score >= 2 ? 1 : 0)
