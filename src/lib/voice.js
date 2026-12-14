// Ovoz.
// 1) Diktor yozuvi: neural TTS (Azure / ElevenLabs / OpenAI) bilan bir marta yaratilgan mp3 —
//    Supabase Storage'dagi ochiq "tts" bucket'ida: tts/<gb|us>-<f|m>/<sha1(matn)>.mp3 (admin panelidan yaratiladi).
// 2) Yozuv topilmasa — brauzerdagi eng tabiiy ingliz ovozi: Edge "Natural", Google UK/US, Apple Enhanced.

const KEY = 'zis-voice'
const DEFAULTS = { accent: 'en-GB', name: '', rate: 0.9, source: 'auto' } // source: auto (diktor, bo'lmasa brauzer) | browser
const SB = import.meta.env?.VITE_SUPABASE_URL
export const AUDIO_BASE = SB ? `${SB}/storage/v1/object/public/tts` : null
export const VOICE_SAMPLE = { 'en-GB': 'Hello! Welcome to ZIS English. Let’s practise together — it’s a lovely day for learning.', 'en-US': 'Hi there! Welcome to ZIS English. Let’s practice together — you’re going to do great.' }
const listeners = new Set()
let voices = []

const hasTTS = () => typeof window !== 'undefined' && 'speechSynthesis' in window
const normLang = (l) => (l || '').replace('_', '-')

function refresh() { voices = hasTTS() ? window.speechSynthesis.getVoices() : []; listeners.forEach((f) => f()) }
if (hasTTS()) { refresh(); window.speechSynthesis.addEventListener?.('voiceschanged', refresh) }
export function onVoicesChanged(f) { listeners.add(f); return () => listeners.delete(f) }

export function getPrefs() { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch (e) { return { ...DEFAULTS } } }
export function setPrefs(p) { try { localStorage.setItem(KEY, JSON.stringify({ ...getPrefs(), ...p })) } catch (e) {} listeners.forEach((f) => f()) }

// ───────── Diktor yozuvlari (mp3) ─────────
export const normText = (t) => String(t).trim().replace(/\s+/g, ' ')
export async function sha1(t) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
export const voiceKey = (accent, gender) => `${accent === 'en-US' ? 'us' : 'gb'}-${gender === 'm' ? 'm' : 'f'}`
const missing = new Set() // topilmagan fayllar — qayta so'ramaslik uchun
let current = null // { audio, token }
let token = 0

function playUrl(url, rate, my) {
  return new Promise((resolve, reject) => {
    if (missing.has(url)) return reject(new Error('missing'))
    const a = new Audio(url)
    a.playbackRate = Math.max(0.7, Math.min(1.2, rate / 0.9)) // 0.9 — odatiy tezlik
    current = { audio: a, token: my }
    a.onended = () => resolve()
    a.onerror = () => { missing.add(url); reject(new Error('missing')) }
    a.play().catch((e) => { if (e?.name === 'NotAllowedError') reject(e); else { missing.add(url); reject(e) } })
  })
}
async function recorded(text, gender, my, rate) {
  const p = getPrefs()
  if (!AUDIO_BASE || p.source === 'browser') throw new Error('off')
  const url = `${AUDIO_BASE}/${voiceKey(p.accent, gender)}/${await sha1(normText(text))}.mp3`
  if (my !== token) throw new Error('cancelled')
  return playUrl(url, rate || p.rate, my)
}
export const recordingsEnabled = () => !!AUDIO_BASE && getPrefs().source !== 'browser'

// ───────── Brauzer ovozlari ─────────
const FEMALE = /sonia|libby|maisie|bella|hollie|mia|aria|jenny|michelle|ana\b|emma|ava|serena|kate|samantha|martha|stephanie|karen|moira|tessa|zira|hazel|susan|female|natasha|clara/i
const MALE = /ryan|thomas|alfie|elliot|ethan|noah|oliver|guy|davis|tony|brian|andrew|christopher|eric|daniel|arthur|alex|fred|george|david|mark|james|male|william|liam/i
export const genderOf = (v) => (FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : '?')
export const isNatural = (v) => /natural|neural|online|premium|enhanced|google (uk|us) english/i.test(v.name)

export function scoreVoice(v, accent) {
  const lang = normLang(v.lang)
  if (!lang.toLowerCase().startsWith('en')) return -1000
  let s = 0
  if (lang === accent) s += 50
  else if (lang === 'en-GB' || lang === 'en-US') s += 15
  else s += 5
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
export function currentVoice() {
  const p = getPrefs()
  const chosen = p.name && voices.find((v) => v.name === p.name && normLang(v.lang).startsWith('en'))
  return chosen || rankedVoices(p.accent)[0] || null
}
// Dialog uchun ayol (f) va erkak (m) ovozi, bir xil aksentda
export function dialogVoices() {
  const list = rankedVoices()
  const first = currentVoice() || list[0] || null
  if (!first) return { f: null, m: null }
  const same = list.filter((v) => normLang(v.lang) === normLang(first.lang))
  const pick = (g) => (genderOf(first) === g ? first : same.find((v) => genderOf(v) === g) || list.find((v) => genderOf(v) === g))
  const f = pick('f'), m = pick('m')
  return { f: f || first, m: m || (f && f !== first ? first : same.find((v) => v !== (f || first))) || first }
}
function browserSay(text, voice, { pitch = 1, rate } = {}) {
  return new Promise((resolve) => {
    if (!hasTTS()) return resolve()
    const p = getPrefs()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice || null; u.lang = voice ? voice.lang : p.accent; u.rate = rate || p.rate; u.pitch = pitch
    u.onend = resolve; u.onerror = resolve
    window.speechSynthesis.speak(u)
  })
}

// ───────── Umumiy API ─────────
export function stopSpeaking() {
  token++
  try { current?.audio.pause() } catch (e) {}
  current = null
  try { window.speechSynthesis.cancel() } catch (e) {}
}

// Bitta matn (so'z, gap). gender: 'f' (odatiy) | 'm'; rate — shu safar uchun tezlik (masalan, diktantda sekin)
export async function speak(text, { gender = 'f', rate } = {}) {
  if (!text) return
  stopSpeaking(); const my = token
  try { await recorded(text, gender, my, rate) } catch (e) {
    if (my !== token || e?.message === 'cancelled') return
    const v = getPrefs().name ? currentVoice() : dialogVoices()[gender]
    await browserSay(text, v || currentVoice(), { rate })
  }
}

// Dialog: [[who, text]] — who 'M' erkak, 'F' ayol. Navbatma-navbat o'qiladi; to'xtatish — stopSpeaking()
export async function speakDialog(lines, { onEnd } = {}) {
  stopSpeaking(); const my = token
  const bv = dialogVoices()
  for (const [who, text] of lines) {
    if (my !== token) return
    const g = who === 'M' ? 'm' : 'f'
    try { await recorded(text, g, my) } catch (e) {
      if (my !== token) return
      const v = bv[g]
      await browserSay(text, v, { pitch: v && v === bv[g === 'm' ? 'f' : 'm'] && g === 'm' ? 0.8 : 1 })
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  if (my === token) onEnd?.()
}
export const ttsSupported = () => hasTTS() || !!AUDIO_BASE
