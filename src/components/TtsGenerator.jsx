import { useEffect, useState } from 'react'
import { api, MODE } from '../lib/api.js'
import { catalogFor } from '../lib/ttsCatalog.js'
import { Icon, Bar } from './ui.jsx'
import { speak, setPrefs, getPrefs } from '../lib/voice.js'

// Admin: barcha so'z va dialoglar uchun diktor (neural TTS) mp3 larini bir marta yaratish.
// Mavjud fayllar o'tkazib yuboriladi — tugmani qayta bosish xavfsiz (faqat yangilari yaratiladi).
export default function TtsGenerator() {
  const [provider, setProvider] = useState(undefined)
  const [err, setErr] = useState('')
  const [run, setRun] = useState(null) // { done, total, created, skipped, failed, chars }
  useEffect(() => { if (MODE === 'supabase') api.tts({ check: true }).then((r) => setProvider(r.provider)).catch((e) => { setErr(e.message); setProvider(null) }) }, [])

  async function generate(accents) {
    setErr('')
    const jobs = []
    for (const acc of accents) for (const [voice, texts] of Object.entries(catalogFor(acc))) for (let i = 0; i < texts.length; i += 20) jobs.push({ voice, texts: texts.slice(i, i + 20) })
    const st = { done: 0, total: jobs.length, created: 0, skipped: 0, failed: [], chars: 0 }
    setRun({ ...st })
    for (const j of jobs) {
      try { const r = await api.tts(j); st.created += r.created; st.skipped += r.skipped; st.chars += r.chars; st.failed.push(...r.failed) }
      catch (e) { st.failed.push({ text: j.voice, error: e.message }); if (/admin|kalit|unauthorized/i.test(e.message)) { setErr(e.message); break } }
      st.done++; setRun({ ...st, failed: [...st.failed] })
    }
  }
  const busy = run && run.done < run.total && !err

  return (
    <section className="card p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Diktor ovozlari</h2>
          <p className="text-muted text-[15px] max-w-2xl">Barcha so‘zlar, iboralar, Listening dialoglari va Speaking savollari uchun native diktor (neural TTS) yozuvlari. Bir marta yaratiladi va Supabase Storage’da saqlanadi — keyin sayt ularni bepul o‘ynaydi.</p>
        </div>
        {provider && <span className="chip bg-green-100 text-green-800"><Icon name="check" size={14} />Provayder: {provider}</span>}
      </div>
      {MODE !== 'supabase' && <p className="text-sm text-muted">Demo rejimda mavjud emas.</p>}
      {MODE === 'supabase' && provider === null && !err && (
        <div className="text-sm bg-amber-50 text-amber-900 rounded-xl px-4 py-3 leading-relaxed flex flex-col gap-2">
          <p><strong>Sayt hozir ham ovozli ishlaydi</strong> — so‘z va dialoglarni brauzerning ingliz ovozi o‘qiydi (Edge va Chrome’da eng tabiiy). Diktor yozuvlari (yanada jonli ovoz) uchun bir marta TTS kaliti kerak.</p>
          <p className="font-semibold">Bepul Azure kalitini olish (5 daqiqa):</p>
          <ol className="list-decimal pl-5 flex flex-col gap-0.5">
            <li><a className="underline" href="https://portal.azure.com" target="_blank" rel="noreferrer">portal.azure.com</a> ga kiring (Microsoft akkaunti bilan).</li>
            <li>Qidiruvga <code>Speech service</code> yozing → <strong>Create</strong>. Region: <code>westeurope</code>, Pricing tier: <strong>Free F0</strong>.</li>
            <li>Yaratilgach: <strong>Keys and Endpoint</strong> → <code>KEY 1</code> ni nusxalang.</li>
            <li>Supabase → <strong>Edge Functions → Secrets</strong> ga qo‘shing: <code>AZURE_SPEECH_KEY</code> = nusxalangan kalit, <code>AZURE_SPEECH_REGION</code> = <code>westeurope</code>.</li>
            <li>Shu sahifani yangilang — “Yetishmayotganlarini yaratish” tugmasi chiqadi.</li>
          </ol>
          <p className="text-[13px]">Muqobil: <code>ELEVENLABS_API_KEY</code> (eng jonli, pullik bo‘lishi mumkin) yoki <code>OPENAI_API_KEY</code>.</p>
          <div><button className="btn-ghost" onClick={() => { const a = getPrefs().accent; speak(a === 'en-US' ? 'Hi there! Welcome to ZIS English.' : 'Hello! Welcome to ZIS English.') }}><Icon name="speaker" size={18} />Hozirgi ovozni eshitish</button></div>
        </div>
      )}
      {err && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
      {MODE === 'supabase' && provider && (
        <div className="flex flex-wrap gap-3">
          <button className="btn-dark" disabled={busy} onClick={() => generate(['en-GB', 'en-US'])}><Icon name="speaker" size={18} />Yetishmayotganlarini yaratish (UK + US)</button>
          <button className="btn-ghost" disabled={busy} onClick={() => generate(['en-GB'])}>Faqat UK</button>
          <button className="btn-ghost" onClick={() => { const a = getPrefs().accent; setPrefs({ source: 'auto' }); speak(a === 'en-US' ? 'Hi there! Welcome to ZIS English.' : 'Hello! Welcome to ZIS English.') }}>Eshitib ko‘rish</button>
        </div>
      )}
      {run && (
        <div className="flex flex-col gap-2">
          <Bar pct={(run.done / run.total) * 100} color="#15803D" />
          <p className="text-sm">{run.done}/{run.total} paket · yangi: <strong>{run.created}</strong> · bor edi: {run.skipped} · {run.chars.toLocaleString()} belgi{run.failed.length > 0 && <span className="text-red-700"> · xato: {run.failed.length}</span>}</p>
          {run.failed.length > 0 && <p className="text-[13px] text-red-800">{run.failed[0].error}</p>}
          {run.done === run.total && !run.failed.length && <p className="text-sm text-green-800">Tayyor! Saytdagi ovozlar endi diktor yozuvidan o‘qiladi.</p>}
        </div>
      )}
    </section>
  )
}
