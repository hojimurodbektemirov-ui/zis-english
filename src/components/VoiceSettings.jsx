import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import { getPrefs, setPrefs, rankedVoices, currentVoice, onVoicesChanged, isNatural, speak, ttsSupported, AUDIO_BASE, VOICE_SAMPLE } from '../lib/voice.js'

const SAMPLE = VOICE_SAMPLE

// Sarlavhadagi tugma: aksent (British / American), ovoz va tezlikni tanlash
export default function VoiceSettings() {
  const [open, setOpen] = useState(false)
  const [, force] = useState(0)
  const ref = useRef(null)
  useEffect(() => onVoicesChanged(() => force((n) => n + 1)), [])
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  if (!ttsSupported()) return null

  const p = getPrefs()
  const list = rankedVoices(p.accent).filter((v) => v.lang.replace('_', '-') === p.accent || isNatural(v)).slice(0, 12)
  const cur = currentVoice()
  const anyNatural = rankedVoices(p.accent).some(isNatural)
  const short = (n) => n.replace(/^Microsoft /, '').replace(/ Online \(Natural\)/, ' · Natural').replace(/ - English \(.*\)$/, '')

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog" title="Ovoz va aksent" className="h-10 px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 font-semibold text-[15px] text-muted hover:text-ink hover:bg-paper">
        <Icon name="speaker" size={18} /><span className="hidden sm:inline">{p.accent === 'en-GB' ? 'UK' : 'US'}</span>
      </button>
      {open && (
        <div role="dialog" aria-label="Ovoz sozlamalari" className="absolute right-0 top-12 z-40 w-[min(340px,90vw)] card p-5 shadow-2xl flex flex-col gap-4">
          <div>
            <p className="font-bold">Ovoz va aksent</p>
            <p className="text-[13px] text-muted">Barcha so‘zlar, dialoglar va savollar shu ovozda o‘qiladi.</p>
          </div>
          <div role="radiogroup" aria-label="Aksent" className="grid grid-cols-2 gap-2">
            {[['en-GB', '🇬🇧 British'], ['en-US', '🇺🇸 American']].map(([k, l]) => (
              <button key={k} role="radio" aria-checked={p.accent === k} onClick={() => { setPrefs({ accent: k, name: '' }); speak(SAMPLE[k]) }}
                className={`h-11 rounded-xl border-2 font-semibold ${p.accent === k ? 'border-indigo bg-indigo-soft' : 'border-line hover:border-ink'}`}>{l}</button>
            ))}
          </div>
          {AUDIO_BASE && (
            <div role="radiogroup" aria-label="Ovoz manbasi" className="flex flex-col gap-1.5">
              {[['auto', 'Diktor yozuvi', 'Native diktor (neural) — eng jonli. Yozuv bo‘lmasa brauzer ovozi.'], ['browser', 'Brauzer ovozi', 'Qurilmadagi ovoz — internet sekin bo‘lsa.']].map(([k, l, d]) => (
                <button key={k} role="radio" aria-checked={p.source === k} onClick={() => setPrefs({ source: k })} className={`text-left rounded-xl border-2 px-3 py-2 ${p.source === k ? 'border-indigo bg-indigo-soft' : 'border-line hover:border-ink'}`}>
                  <span className="block font-semibold text-sm">{l}</span><span className="block text-[12px] text-muted">{d}</span>
                </button>
              ))}
            </div>
          )}
          <label className="flex flex-col gap-1.5 text-sm font-semibold">{AUDIO_BASE && p.source !== 'browser' ? 'Zaxira brauzer ovozi' : 'Ovoz'}
            <select className="input h-11" value={cur?.name || ''} onChange={(e) => { setPrefs({ name: e.target.value }); speak(SAMPLE[p.accent]) }}>
              {list.map((v) => <option key={v.name} value={v.name}>{isNatural(v) ? '★ ' : ''}{short(v.name)} ({v.lang})</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            <span className="flex justify-between"><span>Tezlik</span><span className="text-muted">{p.rate.toFixed(2)}×</span></span>
            <input type="range" min={0.6} max={1.15} step={0.05} value={p.rate} onChange={(e) => setPrefs({ rate: +e.target.value })} className="accent-[#4338CA]" />
          </label>
          <button className="btn-dark h-11" onClick={() => speak(SAMPLE[p.accent])}><Icon name="speaker" size={18} />Eshitib ko‘rish</button>
          {!anyNatural && (!AUDIO_BASE || p.source === 'browser') && (
            <p className="text-[13px] bg-amber-50 text-amber-900 rounded-xl px-3 py-2 leading-relaxed">
              Bu brauzerda tabiiy (neural) ovoz topilmadi. Eng jonli native ovozlar uchun saytni <strong>Microsoft Edge</strong> (Sonia, Ryan, Libby — Natural) yoki <strong>Google Chrome</strong>da (Google UK English) oching.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
