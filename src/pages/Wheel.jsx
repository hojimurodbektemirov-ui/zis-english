import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, shuffle } from '../components/ui.jsx'
import { Confetti } from '../components/Celebrate.jsx'
import WheelCanvas from '../components/WheelCanvas.jsx'
import { parseEntries, encodeWheel, decodeWheel, MAX_SHARE } from '../lib/wheel.js'
import { readQuestionFile } from '../lib/pick.js'
import { useGameText } from '../lib/gameLang.js'
import { useGameSets } from '../lib/useGameSets.js'
import { useApp } from '../App.jsx'
import SaveStatus from '../components/SaveStatus.jsx'

const KEY = 'zis-wheel'
const PREFS = 'zis-wheel-prefs'
const NAMES = 'Ali\nBarno\nDiyor\nFotima\nJasur\nKamola\nOtabek\nSevara'
const THEMES = {
  zis: ['#5B55E0', '#D4FF3A', '#2F7BF6', '#F25C54', '#FFC93C', '#14946A'],
  soft: ['#A7C7FF', '#FFD6A5', '#CDB4FF', '#B9FBC0', '#FFADAD', '#FDFFB6'],
  sea: ['#0B4F9E', '#38BDF8', '#0EA5A4', '#A5F3FC', '#1F6FEB'],
  fest: ['#C1121F', '#F8F4E6', '#1B7F3B', '#F2B705'],
}
const OPTS = { seconds: 8, sound: true, confetti: true, autoRemove: false, theme: 'zis', message: null }
// Yozuv: { id, title, data: { text, results, out } }; out — aylantirishdan keyin olib tashlangan ismlar (qaytarish mumkin)
const blank = (title = '', text = '', results = []) => ({ id: crypto.randomUUID(), title, data: { text, results, out: [] } })
const sample = () => [{ ...blank('', NAMES), sample: true }]
const stored = (key) => { try { return JSON.parse(localStorage.getItem(key)) } catch (e) { return null } }

// Eski versiyada hamma g'ildiraklar bitta kalitda turgan. Bo'sh nom o'rniga tanlangan tildagi standart matn ko'rinadi
function legacy() {
  const ws = stored(KEY)?.wheels
  return (Array.isArray(ws) ? ws : []).filter((w) => typeof w?.text === 'string' && w.text.trim() && (w.text !== NAMES || w.title))
    .map((w) => blank(w.title === 'Omad g‘ildiragi' || w.title === `${w.id}-g‘ildirak` ? '' : w.title || '', w.text, Array.isArray(w.results) ? w.results : []))
}
// Rang, ovoz, vaqt va oxirgi tanlangan sinf shu brauzerda qoladi
function loadPrefs() {
  const d = stored(PREFS) || {}, o = d.opts || stored(KEY)?.opts || {}
  return { cur: d.cur, opts: { ...OPTS, ...o, theme: THEMES[o.theme] ? o.theme : 'zis', message: o.message === 'Tabriklaymiz!' ? null : o.message ?? null } }
}

// G'ildirak (Wheel of names): ro'yxatdan tasodifiy tanlash
export default function Wheel() {
  const { user } = useApp()
  return <Game key={user?.id || 'guest'} user={user} />
}

function Game({ user }) {
  const { wheel: L, err: E } = useGameText()
  const sets = useGameSets('wheel', user, { legacy, sample })
  const [st, setSt] = useState(loadPrefs)
  const [tab, setTab] = useState('names')
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState(null)
  const [note, setNote] = useState(null)
  const control = useRef(null); const title = useRef(null); const stage = useRef(null); const file = useRef(null)
  const { opts } = st
  const saved = sets.items.find((w) => w.id === st.cur) || sets.items[0]
  const wheel = { id: saved.id, title: saved.title, out: [], ...saved.data }
  const entries = useMemo(() => parseEntries(wheel.text), [wheel.text])
  const colors = THEMES[opts.theme]

  useEffect(() => { try { localStorage.setItem(PREFS, JSON.stringify(st)) } catch (e) {} }, [st])
  // Ulashilgan havola: ro'yxat hisobdan yuklangach qo'shiladi, shunda bori ikkinchi marta yozilmaydi
  useEffect(() => {
    if (sets.state === 'loading' || !location.hash.startsWith('#w=')) return
    const shared = decodeWheel(location.hash.slice(3))
    history.replaceState(history.state, '', location.pathname)
    if (!shared) return
    const same = sets.items.find((w) => w.title === shared.title && w.data.text === shared.text)
    const row = same || blank(shared.title, shared.text)
    if (!same) sets.save(row)
    setSt((s) => ({ ...s, cur: row.id }))
  }, [sets.state])
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 6000); return () => clearTimeout(t) }, [note])
  useEffect(() => {
    const k = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !document.querySelector('dialog[open]')) { e.preventDefault(); control.current?.spin() } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])

  const titleOf = (w) => { const i = sets.items.findIndex((x) => x.id === w.id); return w.title.trim() || (i ? L.wheelN(i + 1) : L.title) }
  // Aylanish tugaganda ham eng yangi yozuv ustiga yoziladi (nom shu orada o'zgargan bo'lishi mumkin)
  const now = useRef(wheel); now.current = wheel
  const edit = (patch) => { const { id, title, text, results, out } = now.current; const { title: t = title, ...data } = patch; sets.save({ id, title: t, data: { text, results, out, ...data } }) }
  const setOpt = (patch) => setSt((s) => ({ ...s, opts: { ...s.opts, ...patch } }))
  const lines = () => wheel.text.split(/\r\n|\r|\n/).filter((l) => l.trim())

  function done(entry, color) {
    setSpinning(false); setWinner({ ...entry, color })
    edit({ results: [entry.name, ...now.current.results].slice(0, 500) })
  }
  function close(remove) {
    if (remove) {
      const all = wheel.text.split(/\r\n|\r|\n/)
      edit({ text: all.filter((_, i) => i !== winner.line).join('\n'), out: [...wheel.out, all[winner.line]] })
    }
    setWinner(null)
  }
  const putBack = () => edit({ text: [...lines(), ...wheel.out].join('\n'), out: [] })
  function addWheel() { const w = blank(); sets.save(w); setSt((s) => ({ ...s, cur: w.id })); setTab('names'); title.current.focus() }
  function dropWheel() { if (confirm(L.dropAsk(titleOf(wheel)))) sets.remove(wheel.id) }
  async function copy(text, ok) {
    try { await navigator.clipboard.writeText(text); setNote({ ok: true, text: ok }) } catch (e) { setNote({ ok: false, text: L.copyFail }) }
  }
  function share() {
    const code = encodeWheel(wheel)
    if (code.length > MAX_SHARE) return setNote({ ok: false, text: L.tooLong })
    copy(location.origin + location.pathname + '#w=' + code, L.linkOk)
  }
  async function upload(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try {
      const found = (await readQuestionFile(f)).split(/\r\n|\r|\n/).map((l) => l.trim()).filter(Boolean)
      if (!found.length) throw new Error('empty')
      edit({ text: [...lines(), ...found].join('\n') }); setNote({ ok: true, text: L.added(found.length) })
    } catch (err) { setNote({ ok: false, text: err.message === 'empty' ? E.empty(f.name) : E[err.message] || E.broken }) }
  }
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : stage.current.requestFullscreen?.())?.catch(() => {})

  const TABS = [['names', L.names, entries.length], ['results', L.results, wheel.results.length], ['settings', L.settings]]
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] min-[1800px]:grid-cols-[minmax(0,1fr)_460px] items-stretch">
      <section ref={stage} aria-label={L.title} className="wheel-stage">
        <div className="relative flex items-center gap-2">
          <h1 className="sr-only">{L.title}</h1>
          <input ref={title} className="wheel-title" value={wheel.title} maxLength={60} placeholder={L.listHint} aria-label={L.nameLabel} onChange={(e) => edit({ title: e.target.value })} />
          <button className="wheel-tool" aria-label={L.share} onClick={share} disabled={!entries.length}><Icon name="arrow" size={18} className="-rotate-45" /><span className="hidden sm:inline">{L.share}</span></button>
          {document.fullscreenEnabled && <button className="wheel-tool" aria-label={L.full} onClick={full}><Icon name="device" size={18} className="rotate-90" /><span className="hidden sm:inline">{L.full}</span></button>}
        </div>
        <div className="wheel-box">
          <WheelCanvas L={L} entries={entries} colors={colors} seconds={opts.seconds} sound={opts.sound} control={control} onStart={() => { setSpinning(true); setWinner(null) }} onDone={done} />
        </div>
        <p className="relative text-center text-white/70 text-[15px]" aria-live="polite">
          {!entries.length ? L.empty : spinning ? L.spinning : wheel.results[0] ? <>{L.last} <b className="text-white">{wheel.results[0]}</b></> : <>{L.hint}<span className="hidden [@media(hover:hover)]:inline"> {L.or} <kbd className="font-sans font-semibold text-white">Ctrl + Enter</kbd></span></>}
        </p>
        {note && <p role={note.ok ? 'status' : 'alert'} className={`wheel-note pop ${note.ok ? 'bg-lime text-ink' : 'bg-red-100 text-red-800'}`}>{note.text}</p>}
        {winner && <Winner win={winner} opts={opts} onClose={() => close(opts.autoRemove)} onRemove={() => close(true)} />}
      </section>

      <section aria-label={L.panel} className="card p-5 flex flex-col gap-4 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{L.lists}</h2>
          <div className="flex gap-2">
            <button className="btn-ghost h-11 px-3" onClick={addWheel} disabled={spinning} aria-label={L.add} title={L.add}><Icon name="plus" /></button>
            <button className="btn-ghost h-11 px-3" onClick={dropWheel} disabled={spinning} aria-label={L.drop} title={L.drop}><Icon name="x" /></button>
          </div>
        </div>
        <div role="group" aria-label={L.choose} className="flex flex-wrap gap-2 max-h-[152px] overflow-y-auto">
          {sets.items.map((w) => <button key={w.id} aria-pressed={w.id === wheel.id} disabled={spinning} onClick={() => setSt((s) => ({ ...s, cur: w.id }))} className={`h-11 px-4 max-w-full truncate rounded-xl border font-semibold ${w.id === wheel.id ? 'bg-indigo text-white border-indigo' : 'bg-white border-line hover:border-ink'}`}>{titleOf(w)}</button>)}
        </div>
        <SaveStatus state={sets.state} retry={sets.refresh} next="/wheel" />
        <div className="flex gap-1 rounded-2xl bg-paper p-1" role="group" aria-label={L.section}>
          {TABS.map(([k, l, n]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={`flex-1 h-10 rounded-xl font-semibold text-[14px] whitespace-nowrap ${tab === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}{n != null && <span className=" ml-1 tabular-nums">{n}</span>}</button>)}
        </div>

        {tab === 'names' && <>
          <textarea aria-label={L.area} value={wheel.text} readOnly={spinning} onChange={(e) => edit({ text: e.target.value })} spellCheck={false} placeholder={L.areaHint}
            className="flex-1 min-h-[260px] w-full rounded-2xl border border-line bg-white p-4 text-[16px] leading-relaxed outline-none focus:border-indigo resize-none" />
          <div className="flex gap-2 [&>*]:flex-auto">
            <button className="btn-ghost px-2 text-[14px]" disabled={spinning || entries.length < 2} onClick={() => edit({ text: shuffle(lines()).join('\n') })}>{L.shuffle}</button>
            <button className="btn-ghost px-2 text-[14px]" disabled={spinning || entries.length < 2} onClick={() => edit({ text: lines().sort((a, b) => a.trim().localeCompare(b.trim(), 'uz')).join('\n') })}>{L.sort}</button>
            <button className="btn-ghost px-2 text-[14px]" disabled={spinning} onClick={() => file.current.click()}>{L.file}</button>
          </div>
          {wheel.out.length > 0 && <button className="btn-ghost px-2 text-[14px]" disabled={spinning} onClick={putBack}><Icon name="refresh" size={18} />{L.putBack(wheel.out.length)}</button>}
          <input ref={file} type="file" accept=".docx,.txt" onChange={upload} className="hidden" aria-label={L.fileLabel} />
          <p className="text-sm text-muted">{L.weight}</p>
        </>}

        {tab === 'results' && (wheel.results.length ? <>
          <ol className="flex-1 min-h-[260px] max-h-[460px] overflow-y-auto divide-y divide-line">
            {wheel.results.map((r, i) => <li key={wheel.results.length - i} className="py-2.5 flex gap-3"><span className="text-muted tabular-nums w-8 shrink-0">{wheel.results.length - i}</span><span className="font-semibold break-words min-w-0">{r}</span></li>)}
          </ol>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost px-2 text-[14px]" onClick={() => copy([...wheel.results].reverse().join('\n'), L.resultsOk)}>{L.copy}</button>
            <button className="btn-ghost px-2 text-[14px]" onClick={() => edit({ results: [] })}>{L.clear}</button>
          </div>
        </> : <p className="flex-1 min-h-[260px] text-muted">{L.noResults}</p>)}

        {tab === 'settings' && (
          <div className="flex-1 flex flex-col gap-5">
            <label className="flex flex-col gap-2 font-semibold"><span className="flex justify-between">{L.time} <span className="text-muted tabular-nums">{L.sec(opts.seconds)}</span></span>
              <input type="range" min="2" max="30" value={opts.seconds} onChange={(e) => setOpt({ seconds: Number(e.target.value) })} className="accent-indigo w-full" /></label>
            <fieldset className="flex flex-col gap-2"><legend className="font-semibold mb-2">{L.colors}</legend>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(THEMES).map(([k, cs]) => (
                  <button key={k} aria-pressed={opts.theme === k} onClick={() => setOpt({ theme: k })} className={`rounded-2xl border-2 p-2.5 text-left text-[14px] font-semibold ${opts.theme === k ? 'border-indigo' : 'border-line hover:border-muted'}`}>
                    <span className="flex rounded-lg overflow-hidden h-6 mb-1.5" aria-hidden="true">{cs.map((c) => <i key={c} className="flex-1" style={{ background: c }} />)}</span>{L.themes[k]}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-1">
              {[['sound', L.sound], ['confetti', L.confetti], ['autoRemove', L.autoRemove]].map(([k, l]) => (
                <label key={k} className="flex items-center gap-3 min-h-[40px] font-semibold"><input type="checkbox" checked={opts[k]} onChange={(e) => setOpt({ [k]: e.target.checked })} className="w-5 h-5 accent-indigo" />{l}</label>
              ))}
            </div>
            <label className="flex flex-col gap-2 font-semibold">{L.message}<input className="input" value={opts.message ?? L.congrats} maxLength={60} onChange={(e) => setOpt({ message: e.target.value })} /></label>
          </div>
        )}
      </section>
    </div>
  )
}

function Winner({ win, opts, onClose, onRemove }) {
  const { wheel: L, close } = useGameText()
  const message = (opts.message ?? L.congrats).trim()
  const ref = useRef(null)
  const [root, setRoot] = useState(null)
  useEffect(() => { ref.current.showModal(); setRoot(ref.current) }, [])
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }} aria-labelledby="wheel-win" className="wheel-win">
      {opts.confetti && root && <Confetti burst={win} root={root} count={220} origin={{ x: 0.5, y: 0.45 }} />}
      <div className="wheel-win-card bg-white text-ink">
        <span className="block h-3" style={{ background: win.color }} aria-hidden="true" />
        <div className="p-7 sm:p-10 flex flex-col gap-6">
          {message && <p className="text-lg sm:text-xl text-muted font-semibold">{message}</p>}
          <p id="wheel-win" className={`font-display font-bold tracking-tight break-words leading-[1.1] ${win.name.length < 18 ? 'text-5xl sm:text-7xl' : 'text-3xl sm:text-5xl'}`}>{win.name}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn-indigo" onClick={onClose}>{close}</button>
            {!opts.autoRemove && <button className="btn-ghost" onClick={onRemove}>{L.remove}</button>}
          </div>
        </div>
      </div>
    </dialog>
  )
}
