// Diktor ovozi (neural TTS) — matnni mp3 ga aylantirib, ochiq "tts" bucket'iga bir marta saqlaydi.
// Sayt keyin faylni to'g'ridan-to'g'ri Storage'dan o'ynaydi (har bosishda pul ketmaydi).
// Faqat ADMIN chaqira oladi (admin panelidagi "Diktor ovozlari" tugmasi).
//
// Provayder — qaysi kalit o'rnatilgan bo'lsa (yoki TTS_PROVIDER=azure|elevenlabs|openai):
//   Azure:       AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (masalan westeurope)  — Sonia/Ryan (UK), Jenny/Guy (US)
//   ElevenLabs:  ELEVENLABS_API_KEY  (ixtiyoriy ELEVENLABS_VOICES='{"gb-f":"<id>",...}')
//   OpenAI:      OPENAI_API_KEY
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const VOICES = ['gb-f', 'gb-m', 'us-f', 'us-m'] as const
type Voice = typeof VOICES[number]

const AZURE: Record<Voice, string> = { 'gb-f': 'en-GB-SoniaNeural', 'gb-m': 'en-GB-RyanNeural', 'us-f': 'en-US-JennyNeural', 'us-m': 'en-US-GuyNeural' }
// ElevenLabs premade ovozlari: Alice (UK), George (UK), Sarah (US), Brian (US)
const ELEVEN: Record<Voice, string> = { 'gb-f': 'Xb7hH8MSUJpSbSDYk0k2', 'gb-m': 'JBFqnCBsd6RMkjVDRZzb', 'us-f': 'EXAVITQu4vr4xnSDxMaL', 'us-m': 'nPczCjzI2devNBz1zQrb' }
const OPENAI: Record<Voice, string> = { 'gb-f': 'coral', 'gb-m': 'ash', 'us-f': 'nova', 'us-m': 'onyx' }

const env = (k: string) => Deno.env.get(k) ?? ''
function provider(): string {
  const p = env('TTS_PROVIDER').toLowerCase()
  if (p) return p
  if (env('AZURE_SPEECH_KEY')) return 'azure'
  if (env('ELEVENLABS_API_KEY')) return 'elevenlabs'
  if (env('OPENAI_API_KEY')) return 'openai'
  return ''
}

// Mijoz bilan bir xil: bo'shliqlarni normallashtirish → SHA-1 → fayl nomi
export const norm = (t: string) => t.trim().replace(/\s+/g, ' ')
async function sha1(t: string) {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

async function synth(p: string, voice: Voice, text: string): Promise<Uint8Array> {
  let res: Response
  if (p === 'azure') {
    const lang = voice.startsWith('gb') ? 'en-GB' : 'en-US'
    res = await fetch(`https://${env('AZURE_SPEECH_REGION')}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': env('AZURE_SPEECH_KEY'), 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'zis-english' },
      body: `<speak version="1.0" xml:lang="${lang}"><voice name="${AZURE[voice]}"><prosody rate="-6%">${xml(text)}</prosody></voice></speak>`,
    })
  } else if (p === 'elevenlabs') {
    const ids = { ...ELEVEN, ...JSON.parse(env('ELEVENLABS_VOICES') || '{}') }
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ids[voice]}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': env('ELEVENLABS_API_KEY'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.55, similarity_boost: 0.75 } }),
    })
  } else if (p === 'openai') {
    const accent = voice.startsWith('gb') ? 'a natural, clear Standard British (Southern English) accent' : 'a natural, clear General American accent'
    res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: OPENAI[voice], input: text, response_format: 'mp3', instructions: `You are a native English teacher. Speak with ${accent}, at a calm pace suitable for language learners.` }),
    })
  } else throw new Error('TTS provayderi sozlanmagan')
  if (!res.ok) throw new Error(`${p} ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return new Uint8Array(await res.arrayBuffer())
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    // Faqat admin
    const sb = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return json({ error: 'unauthorized' }, 401)
    const { data: me } = await sb.from('profiles').select('role').eq('id', user.id).single()
    if (me?.role !== 'admin') return json({ error: 'Faqat admin diktor ovozlarini yarata oladi' }, 403)

    const body = await req.json().catch(() => ({}))
    const p = provider()
    if (body.check) return json({ provider: p || null })
    if (!p) return json({ error: 'TTS kaliti o‘rnatilmagan: Edge Functions → Secrets ga AZURE_SPEECH_KEY + AZURE_SPEECH_REGION, ELEVENLABS_API_KEY yoki OPENAI_API_KEY qo‘shing' }, 400)

    const voice = body.voice as Voice
    const texts: string[] = Array.isArray(body.texts) ? body.texts.map((t: unknown) => norm(String(t))).filter(Boolean) : []
    if (!VOICES.includes(voice)) return json({ error: 'voice: gb-f | gb-m | us-f | us-m' }, 400)
    if (texts.length > 25 || texts.some((t) => t.length > 600)) return json({ error: 'Bir so‘rovda 25 tagacha, har biri 600 belgigacha' }, 400)

    const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
    const hashes = await Promise.all(texts.map(sha1))
    const { data: have } = await admin.storage.from('tts').list(voice, { limit: 10000 })
    const existing = new Set((have ?? []).map((f) => f.name))
    let created = 0, skipped = 0, chars = 0
    const failed: { text: string; error: string }[] = []
    for (let i = 0; i < texts.length; i++) {
      const name = hashes[i] + '.mp3'
      if (existing.has(name)) { skipped++; continue }
      try {
        const audio = await synth(p, voice, texts[i])
        const { error } = await admin.storage.from('tts').upload(`${voice}/${name}`, audio, { contentType: 'audio/mpeg', cacheControl: '31536000', upsert: true })
        if (error) throw error
        created++; chars += texts[i].length
      } catch (e) { failed.push({ text: texts[i], error: (e as Error).message }) }
    }
    return json({ provider: p, created, skipped, chars, failed })
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
