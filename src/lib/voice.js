// Ovoz: brauzerdagi eng tabiiy ingliz (native) ovozini tanlaydi.
// Eng yaxshisi — neural ovozlar: Edge'da "Microsoft Sonia/Ryan/Libby Online (Natural)", Chrome'da "Google UK/US English",
// Apple'da "Daniel/Serena/Samantha (Enhanced/Premium)". Robot ovozlar (eSpeak, eski desktop ovozlar) pastga tushadi.

const KEY = 'zis-voice'
const DEFAULTS = { accent: 'en-GB', name: '', rate: 0.9 }
const listeners = new Set()
let voices = []

const hasTTS = () => typeof window !== 'undefined' && 'speechSynthesis' in window
const normLang = (l) => (l || '').replace('_', '-')

function refresh() { voices = hasTTS() ? window.speechSynthesis.getVoices() : []; listeners.forEach((f) => f()) }
if (hasTTS()) {
  refresh()
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh)
}
export function onVoicesChanged(f) { listeners.add(f); return () => listeners.delete(f) }

export function getPrefs() { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch (e) { return { ...DEFAULTS } } }
export function setPrefs(p) { try { localStorage.setItem(KEY, JSON.stringify({ ...getPrefs(), ...p })) } catch (e) {} listeners.forEach((f) => f()) }

const FEMALE = /sonia|libby|maisie|bella|hollie|mia|aria|jenny|michelle|ana\b|emma|ava|serena|kate|samantha|martha|stephanie|karen|moira|tessa|zira|hazel|susan|female|natasha|clara|sonia/i
const MALE = /ryan|thomas|alfie|elliot|ethan|noah|oliver|guy|davis|tony|brian|andrew|christopher|eric|daniel|arthur|alex|oliver|fred|george|david|mark|james|male|william|liam/i
export const genderOf = (v) => (FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : '?')
export const isNatural = (v) => /natural|neural|online|premium|enhanced|google (uk|us) english/i.test(v.name)

// Ovozga ball: kerakli aksent + tabiiylik
export function scoreVoice(v, accent) {
  const lang = normLang(v.lang)
  if (!lang.toLowerCase().startsWith('en')) return -1000
  let s = 0
  if (lang === accent) s += 50
  else if (lang === 'en-GB' || lang === 'en-US') s += 15
  else s += 5 // en-AU, en-IE, en-IN…
  if (/natural|neural/i.test(v.name)) s += 45
  if (/online/i.test(v.name)) s += 10
  if (/premium|enhanced/i.test(v.name)) s += 35
  if (/google (uk|us) english/i.test(v.name)) s += 30
  if (/sonia|ryan|libby|thomas|maisie|aria|jenny|guy|andrew|emma|ava|brian|daniel|serena|kate|samantha/i.test(v.name)) s += 10
  if (/espeak|compact|novelty|whisper|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|zarvox|albert|bahh/i.test(v.name)) s -= 80
  if (!v.localService) s += 3
  return s
}

export function rankedVoices(accent = getPrefs().accent) {
  return voices.filter((v) => scoreVoice(v, accent) > -1000).sort((a, b) => scoreVoice(b, accent) - scoreVoice(a, accent))
}

// Tanlangan (yoki eng yaxshi) ovoz
export function currentVoice() {
  const p = getPrefs()
  const chosen = p.name && voices.find((v) => v.name === p.name && normLang(v.lang).startsWith('en'))
  return chosen || rankedVoices(p.accent)[0] || null
}

// Dialog uchun ikki xil ovoz (iloji bo'lsa — biri ayol, biri erkak, bir xil aksentda)
export function dialogVoices() {
  const list = rankedVoices()
  const a = currentVoice() || list[0] || null
  if (!a) return [null, null]
  const ga = genderOf(a)
  const sameAccent = list.filter((v) => v !== a && normLang(v.lang) === normLang(a.lang))
  const b = sameAccent.find((v) => genderOf(v) !== ga && genderOf(v) !== '?') || sameAccent[0] || list.find((v) => v !== a) || a
  return [a, b]
}

function utter(text, voice, { rate, pitch = 1 } = {}) {
  const u = new SpeechSynthesisUtterance(text)
  const p = getPrefs()
  u.voice = voice || null
  u.lang = voice ? voice.lang : p.accent
  u.rate = rate ?? p.rate
  u.pitch = voice ? 1 : pitch
  return u
}

export function speak(text, opts = {}) {
  if (!hasTTS() || !text) return
  try { window.speechSynthesis.cancel(); window.speechSynthesis.speak(utter(text, opts.voice || currentVoice(), opts)) } catch (e) {}
}

// Navbatma-navbat o'qish (Listening dialoglari). lines: [[who, text]]; who 'A' → 1-ovoz, boshqasi → 2-ovoz
export function speakDialog(lines, { onEnd } = {}) {
  if (!hasTTS()) return
  const ss = window.speechSynthesis
  ss.cancel()
  const [va, vb] = dialogVoices()
  lines.forEach(([who, text], i) => {
    // ikkala ovoz bir xil bo'lib qolsa, ohang bilan farqlaymiz
    const u = utter(text, who === 'A' ? va : vb, { pitch: who === 'A' ? 1 : 1.2 })
    if (va && va === vb && who !== 'A') u.pitch = 1.2
    if (i === lines.length - 1 && onEnd) u.onend = onEnd
    ss.speak(u)
  })
}
export function stopSpeaking() { try { window.speechSynthesis.cancel() } catch (e) {} }
export const ttsSupported = hasTTS
