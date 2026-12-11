// Jonli duel protokoli (React'siz, test qilish oson).
//
// Muhim qoidalar:
//  • Qurilmalar soati bir xil emas. Shuning uchun xona egasi o'yin boshlanish vaqtini
//    mutlaq soat (Date.now) bilan emas, "necha ms dan keyin" (startIn) ko'rinishida yuboradi.
//    Har bir o'yinchi uni o'z soatiga o'giradi.
//  • Realtime xabarlar yo'qolishi mumkin (kech kirish, internet uzilishi). Shuning uchun:
//    yangi kirgan o'yinchi 'sync' so'raydi, xona egasi esa o'yin davomida holatni
//    har bir necha soniyada qayta yuboradi.
//  • Har bir o'yinning o'z id'si (g) bor: oldingi o'yinning kechikkan ballari yangisiga aralashmaydi.
export const LEAD_MS = 3500
export const BEAT_MS = 3000

const rid = () => Math.random().toString(36).slice(2, 10)

export function createDuel({ me, host, send, clock = () => Date.now(), onChange = () => {} }) {
  const s = { game: null, scores: {}, my: null }
  const emit = () => onChange(s)
  const endAt = () => (s.game ? s.game.at + s.game.sec * 1000 : 0)
  const running = () => !!s.game && clock() < endAt()
  const gameMsg = () => ({ t: 'game', g: s.game.g, qs: s.game.qs, sec: s.game.sec, startIn: s.game.at - clock(), by: me.id })
  const scoreMsg = () => ({ t: 'score', g: s.game.g, id: me.id, by: me.id, name: me.name, role: me.role, ...s.my })

  function reset(game) {
    s.game = game; s.scores = {}
    s.my = { score: 0, answered: 0, finished: false, ms: null }
  }
  function adopt(m) {
    const at = clock() + m.startIn
    if (s.game && s.game.g === m.g) {
      // Birinchi xabar kechikib kelgan bo'lsa — vaqtni tuzatamiz (kichik farqlarga tegmaymiz)
      if (Math.abs(s.game.at - at) > 1500) { s.game = { ...s.game, at }; emit() }
      return
    }
    if (at + m.sec * 1000 <= clock()) return // allaqachon tugagan o'yin
    reset({ g: m.g, qs: m.qs, sec: m.sec, at }); emit()
  }
  function pushMine() {
    s.scores = { ...s.scores, [me.id]: scoreMsg() }
    send(scoreMsg())
  }

  return {
    get state() { return s },
    endAt,
    phase() {
      if (!s.game) return 'wait'
      const t = clock()
      if (t < s.game.at) return 'count'
      return t < endAt() ? 'play' : 'over'
    },
    // Xona egasi o'yinni boshlaydi
    start(qs, sec = 60) {
      if (!host) return
      reset({ g: rid(), qs, sec, at: clock() + LEAD_MS })
      send(gameMsg()); emit()
    },
    // Kanalga ulanganda (va qayta ulanganda): joriy o'yinni so'raymiz
    hello() { if (!host) send({ t: 'sync', by: me.id }) },
    handle(m) {
      if (!m || m.by === me.id) return // o'z xabarimizning aks-sadosi
      if (m.t === 'game' && !host) adopt(m)
      else if (m.t === 'sync' && host && running()) send(gameMsg())
      else if (m.t === 'score' && s.game && m.g === s.game.g) { s.scores = { ...s.scores, [m.id]: m }; emit() }
    },
    answer(ok) {
      if (this.phase() !== 'play' || !s.my || s.my.finished) return false
      const n = s.game.qs.length
      s.my = { ...s.my, score: s.my.score + (ok ? 1 : 0), answered: s.my.answered + 1 }
      if (s.my.answered >= n) s.my = { ...s.my, finished: true, ms: clock() - s.game.at }
      pushMine(); emit()
      return true
    },
    // Vaqt tugadi — yakuniy ballni (ikki marta, yo'qolmasligi uchun) yuboramiz
    finish() {
      if (!s.my) return
      if (!s.my.finished) s.my = { ...s.my, finished: true }
      pushMine(); emit()
    },
    // Davriy: xona egasi o'yin holatini qayta yuboradi (yo'qolgan/kech kelganlar uchun)
    beat() { if (host && running()) send(gameMsg()) },
    allDone(peers) {
      if (!s.game || !peers.length) return false
      return peers.every((p) => (p.id === me.id ? s.my?.finished : s.scores[p.id]?.finished))
    },
  }
}
