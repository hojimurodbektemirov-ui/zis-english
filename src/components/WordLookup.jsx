import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { lookup, cleanWord } from '../lib/dict.js'
import { api } from '../lib/api.js'
import { Icon, speak } from './ui.jsx'

// O'qish matnidagi notanish so'zlar: bosilganda tarjima chiqadi va so'z qizil bilan belgilanadi.
// reveal=false (qat'iy mock) — test davomida faqat belgilanadi, tarjima test yakunida ochiladi.
const Ctx = createContext(null)

export function LookupProvider({ children, reveal = true }) {
  const [marked, setMarked] = useState([])
  const [pop, setPop] = useState(null) // { word, x, y }
  const value = {
    reveal,
    marked,
    has: (w) => marked.includes(cleanWord(w)),
    click(raw, e) {
      const w = cleanWord(raw); if (!w || w.length < 2) return
      if (!reveal) { setMarked((m) => (m.includes(w) ? m.filter((x) => x !== w) : [...m, w])); return }
      if (!marked.includes(w)) setMarked((m) => [...m, w])
      const r = e.currentTarget.getBoundingClientRect()
      setPop({ word: w, x: r.left + r.width / 2, y: r.bottom })
    },
    unmark: (w) => { setMarked((m) => m.filter((x) => x !== w)); setPop(null) },
    show: (w, e) => { const r = e.currentTarget.getBoundingClientRect(); setPop({ word: w, x: r.left + r.width / 2, y: r.bottom }) },
  }
  return <Ctx.Provider value={value}>{children}{pop && reveal && <Popover {...pop} onClose={() => setPop(null)} onUnmark={() => value.unmark(pop.word)} />}</Ctx.Provider>
}
export const useLookup = () => useContext(Ctx)

// Matnni so'zlarga bo'lib, har birini bosiladigan qiladi (provider bo'lmasa — oddiy matn)
export function LookupText({ text }) {
  const L = useContext(Ctx)
  if (!L) return text
  return String(text).split(/([A-Za-z][A-Za-z'’-]*)/).map((p, i) => (i % 2
    ? <span key={i} className={`lk ${L.has(p) ? 'lk-on' : ''}`} onClick={(e) => L.click(p, e)}>{p}</span>
    : p))
}

function useWord(word) {
  const [d, setD] = useState(null)
  useEffect(() => { let on = true; setD(null); lookup(word).then((r) => on && setD(r || { en: word })); return () => { on = false } }, [word])
  return d
}

function Popover({ word, x, y, onClose, onUnmark }) {
  const d = useWord(word)
  const ref = useRef(null)
  const [saved, setSaved] = useState('')
  useEffect(() => {
    const out = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.classList?.contains('lk')) onClose() }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc) }
  }, [onClose])
  useEffect(() => setSaved(''), [word])
  const left = Math.min(Math.max(12, x - 160), window.innerWidth - 332)
  const top = Math.min(y + 8, window.innerHeight - 260)
  async function add() {
    try { await api.addMyWords([{ en: d.base || d.en, uz: d.uz, def: d.def }]); setSaved('Lug‘atingizga qo‘shildi') } catch (e) { setSaved(e.message) }
  }
  return (
    <div ref={ref} role="dialog" aria-label={`${word} so‘zining ma’nosi`} className="fixed z-50 w-[320px] max-w-[calc(100vw-24px)] card p-4 shadow-xl flex flex-col gap-2" style={{ left, top }}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-display text-2xl font-bold break-words">{d?.base || word}</p>
          {(d?.phon || d?.pos) && <p className="text-sm text-muted">{d.phon}{d.phon && d.pos ? ' · ' : ''}{d.pos}</p>}
        </div>
        <button onClick={() => speak(d?.base || word)} className="w-9 h-9 rounded-xl grid place-items-center hover:bg-paper" aria-label="Talaffuzni eshitish"><Icon name="speaker" size={18} /></button>
        <button onClick={onClose} className="w-9 h-9 rounded-xl grid place-items-center hover:bg-paper" aria-label="Yopish"><Icon name="x" size={18} /></button>
      </div>
      {!d ? <p className="text-sm text-muted">Qidirilmoqda…</p> : (
        <>
          <p className="text-[15px]"><span className="text-[12px] font-bold text-muted block">O‘ZBEKCHA</span>{d.uz || <span className="text-muted">Tarjima topilmadi</span>}</p>
          {d.def && <p className="text-[14px]"><span className="text-[12px] font-bold text-muted block">ENGLISH</span>{d.def}</p>}
          {d.source === 'avtomatik' && d.uz && <p className="text-[12px] text-muted">Avtomatik tarjima — taxminiy bo‘lishi mumkin.</p>}
        </>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        <button onClick={add} disabled={!d || !!saved} className="btn-indigo h-10 px-3 text-sm"><Icon name="plus" size={16} />Lug‘atga</button>
        <button onClick={onUnmark} className="btn-ghost h-10 px-3 text-sm">Belgini olish</button>
      </div>
      {saved && <p role="status" className="text-sm text-green-800">{saved}</p>}
    </div>
  )
}

// Test yakunida: belgilangan so'zlar ro'yxati, tarjimasi va lug'atga yozib olish
export function MarkedWords({ title = 'Belgilagan so‘zlaringiz' }) {
  const L = useContext(Ctx)
  const [rows, setRows] = useState({})
  const [status, setStatus] = useState('')
  const words = L?.marked || []
  const show = !!L && L.reveal
  useEffect(() => { if (show) words.forEach((w) => { if (!rows[w]) lookup(w).then((r) => setRows((x) => ({ ...x, [w]: r || { en: w } }))) }) }, [show, words.join('|')]) // eslint-disable-line
  if (!show || !words.length) return null
  async function addAll() {
    try { await api.addMyWords(words.map((w) => rows[w] || { en: w }).map((d) => ({ en: d.base || d.en, uz: d.uz || '', def: d.def || '' }))); setStatus(`${words.length} ta so‘z lug‘atingizga qo‘shildi — “Lug‘at” bo‘limida takrorlaysiz.`) }
    catch (e) { setStatus(e.message) }
  }
  return (
    <section className="card p-5 flex flex-col gap-3" aria-labelledby="mw-h">
      <div className="flex flex-wrap items-center gap-3">
        <h3 id="mw-h" className="font-bold text-lg flex-1">{title} · {words.length}</h3>
        <button className="btn-indigo h-10 px-4 text-sm" onClick={addAll} disabled={!!status}><Icon name="plus" size={16} />Hammasini lug‘atga</button>
      </div>
      <ul className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))]">
        {words.map((w) => {
          const d = rows[w]
          return (
            <li key={w} className="rounded-2xl bg-paper p-3 flex flex-col gap-0.5">
              <button className="lk lk-on self-start font-semibold px-1" onClick={(e) => L.show(w, e)}>{d?.base || w}</button>
              <span className="text-[15px]">{d ? d.uz || '—' : 'Qidirilmoqda…'}</span>
              {d?.def && <span className="text-[13px] text-muted">{d.def}</span>}
            </li>
          )
        })}
      </ul>
      {status && <p role="status" className="text-sm text-green-800 bg-green-50 rounded-xl px-3 py-2">{status}</p>}
    </section>
  )
}
