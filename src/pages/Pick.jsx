import { useEffect, useRef, useState } from 'react'
import { Icon, shuffle } from '../components/ui.jsx'
import { parseQuestions, readQuestionFile, MAX_QUESTIONS, SAMPLE } from '../lib/pick.js'

const KEY = 'zis-pick'
const newGame = (text) => ({ text, cards: shuffle(parseQuestions(text)).map((c) => ({ ...c, done: false })) })

// Taxta shu brauzerda saqlanadi: dars paytida sahifa yangilansa ham ochilgan raqamlar yo'qolmaydi
function load() {
  try {
    const g = JSON.parse(localStorage.getItem(KEY))
    if (typeof g.text === 'string' && g.cards.length && g.cards.every((c) => typeof c.q === 'string')) return g
  } catch (e) {}
  return newGame(SAMPLE)
}

// Raqam tanla (Pick a Number): raqamlangan konvertlar, har birining ichida tasodifiy savol
export default function Pick() {
  const [game, setGame] = useState(load)
  const [open, setOpen] = useState(null)
  const [editing, setEditing] = useState(false)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(game)) } catch (e) {} }, [game])

  const left = game.cards.filter((c) => !c.done).length
  const pick = (i) => { setOpen(i); setGame((g) => ({ ...g, cards: g.cards.map((c, k) => (k === i ? { ...c, done: true } : c)) })) }

  if (editing) return <Editor game={game} onCancel={() => setEditing(false)} onStart={(text) => { setGame(newGame(text)); setEditing(false) }} />
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-4xl sm:text-5xl font-bold">Raqam tanla</h1>
          <p className="mt-2 text-muted text-lg">{game.text === SAMPLE ? 'Bu namuna o‘yin: 20 ta raqam ortida 20 ta savol.' : 'Raqamni bosing — ortidagi savol ochiladi.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setGame(newGame(game.text))}><Icon name="refresh" />Qayta aralashtirish</button>
          <button className="btn-indigo" onClick={() => setEditing(true)}><Icon name="pen" />Savollarni kiritish</button>
        </div>
      </div>

      <section aria-label="Raqamlar taxtasi" className="pick-board">
        <ol className="pick-grid">
          {game.cards.map((c, i) => (
            <li key={i}>
              <button className={`pick-env ${c.done ? 'is-open' : ''}`} onClick={() => pick(i)} aria-label={`${i + 1}-raqam${c.done ? ', ochilgan' : ''}`}>
                <span className="pick-body" /><span className="pick-flap" /><span className="pick-seal">{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-white/75" aria-live="polite">{left ? `${left} ta raqam qoldi` : 'Barcha raqamlar ochildi. Yangi o‘yin uchun qayta aralashtiring.'}</p>
      </section>

      {open != null && <Question n={open + 1} card={game.cards[open]} onClose={() => setOpen(null)} />}
    </div>
  )
}

function Question({ n, card, onClose }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => { ref.current.showModal() }, [])
  const size = card.q.length < 90 ? 'text-3xl sm:text-5xl' : card.q.length < 260 ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-2xl'
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="pick-q" className="pick-card bg-white text-ink">
      <div className="flex flex-col gap-7 p-6 sm:p-12">
        <span className="pick-num" aria-label={`${n}-raqam`}>{n}</span>
        <p id="pick-q" className={`font-display font-bold tracking-tight leading-[1.2] whitespace-pre-line break-words ${size}`}>{card.q}</p>
        {shown && <p role="status" className="rounded-2xl bg-green-100 text-green-800 px-5 py-4 text-xl sm:text-3xl font-bold break-words">{card.a}</p>}
        <div className="flex flex-wrap gap-3">
          {card.a && !shown && <button className="btn-indigo" onClick={() => setShown(true)}>Javobni ko‘rsatish</button>}
          <button className="btn-ghost" onClick={() => ref.current.close()}>Raqamlarga qaytish</button>
        </div>
      </div>
    </dialog>
  )
}

function Editor({ game, onCancel, onStart }) {
  const [text, setText] = useState(game.text === SAMPLE ? '' : game.text)
  const [msg, setMsg] = useState(null)
  const file = useRef(null)
  const list = parseQuestions(text)
  const tooMany = list.length > MAX_QUESTIONS

  async function upload(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try {
      const t = (await readQuestionFile(f)).trim()
      const n = parseQuestions(t).length
      if (!n) throw new Error(`“${f.name}” ichida matn topilmadi. Savollar rasm bo‘lsa, ularni yozib kiriting.`)
      setText((old) => (old.trim() ? old.trimEnd() + '\n' : '') + t)
      setMsg({ ok: true, text: `“${f.name}” faylidan ${n} ta savol qo‘shildi.` })
    } catch (err) { setMsg({ ok: false, text: err.message }) }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-bold">Savollarni kiritish</h1>
        <p className="mt-2 text-muted text-lg">Har bir abzas bitta savol bo‘ladi. 5 ta abzas yozsangiz, 5 ta raqam chiqadi.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <div className="card p-5 sm:p-6 flex flex-col gap-4">
          <label htmlFor="pick-text" className="font-bold text-lg">Savollar</label>
          <textarea id="pick-text" value={text} onChange={(e) => setText(e.target.value)} rows={13} className="w-full rounded-2xl border border-line bg-white p-4 text-[16px] leading-relaxed outline-none focus:border-indigo"
            placeholder={'Which planet do people call the Red Planet? Javob: Mars\nWhat is the plural of “mouse”? Javob: Mice'} />
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-ghost" onClick={() => file.current.click()}><Icon name="plus" />Fayl yuklash</button>
            <input ref={file} type="file" accept=".docx,.txt" onChange={upload} className="hidden" aria-label="Savollar fayli" />
            <span className="text-sm text-muted">Word (.docx) yoki .txt. Fayl qurilmangizdan chiqmaydi.</span>
          </div>
          {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-2xl px-4 py-3 font-semibold ${msg.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{msg.text}</p>}
          <p className="text-[15px] text-muted">Javob shart emas. Qo‘shmoqchi bo‘lsangiz, savoldan keyin “Javob: …” deb yozing. “A) …” bilan boshlangan qatorlar tepadagi savolning varianti bo‘ladi.</p>
        </div>
        <section aria-label="Savollar ro‘yxati" className="card p-5 sm:p-6 flex flex-col gap-4">
          <h2 className="font-bold text-lg" aria-live="polite">{list.length ? `${list.length} ta savol topildi` : 'Savollar shu yerda ko‘rinadi'}</h2>
          {list.length > 0 && (
            <ul className="divide-y divide-line max-h-[440px] overflow-y-auto">
              {list.map((c, i) => (
                <li key={i} className="py-3 pr-2 break-words">
                  <p className="whitespace-pre-line">{c.q}</p>
                  {c.a && <p className="text-sm text-green-800 font-semibold mt-0.5">Javob: {c.a}</p>}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[15px] text-muted">Savollar raqamlarga tasodifiy tarqatiladi: qaysi raqamda nima borligini siz ham bilmaysiz.</p>
        </section>
      </div>
      {tooMany && <p role="alert" className="rounded-2xl px-4 py-3 font-semibold bg-red-100 text-red-800">Bir o‘yinda ko‘pi bilan {MAX_QUESTIONS} ta savol bo‘ladi, hozir {list.length} ta. Ortiqchasini o‘chiring.</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn-indigo" disabled={!list.length || tooMany} onClick={() => onStart(text)}>O‘yinni boshlash</button>
        <button className="btn-ghost" onClick={onCancel}>Bekor qilish</button>
        {game.text !== SAMPLE && <button className="btn-ghost" onClick={() => onStart(SAMPLE)}>Namuna o‘yinini ochish</button>}
      </div>
    </div>
  )
}
