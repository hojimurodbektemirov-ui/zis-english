import { useEffect, useMemo, useState } from 'react'
import { Icon, Bar, speak, tone, tint } from './ui.jsx'
import { QuizBlock } from './ExamKit.jsx'
import { LookupProvider, LookupText, MarkedWords } from './WordLookup.jsx'
import { reviewWriting } from '../lib/localAi.js'
import { speakDialog, stopSpeaking, ttsSupported } from '../lib/voice.js'
import LessonGames, { Cards, dueCount } from './LessonGames.jsx'
import { useApp } from '../App.jsx'
import { EARNS_XP } from '../lib/engine.js'
import { api } from '../lib/api.js'
import { bestFromRefs } from '../lib/practice.js'

// IELTS / CEFR kurslari: modul → dars (nazariya, misollar, lug'at, matn/audio, mashq, yozma/og'zaki topshiriq).
// Tugatilgan darslar har bir foydalanuvchi uchun alohida, shu brauzerda saqlanadi va
// serverdagi XP jurnalidan (ref: course-<dars id>) to'ldiriladi — boshqa qurilma yoki manzilda ham ko'rinadi.
// (Dars mashqlari imtihon natijalari tarixiga yozilmaydi — u faqat to'liq testlar uchun.)
const keyOf = (uid) => 'zis-course-done:' + (uid || 'guest')
export function readDone(uid) { try { return new Set(JSON.parse(localStorage.getItem(keyOf(uid)) || '[]')) } catch (e) { return new Set() } }
function writeDone(uid, set) { try { localStorage.setItem(keyOf(uid), JSON.stringify([...set])) } catch (e) {} }

export default function Course({ course, color = '#0F766E', soft = '#E6F6F3', userId }) {
  const [done, setDone] = useState(() => readDone(userId))
  const { user, award } = useApp() || {}
  const [open, setOpen] = useState(null) // dars id
  const [review, setReview] = useState(null) // { vocab, done? }
  const flat = useMemo(() => course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m }))), [course])
  const total = flat.length
  const nDone = flat.filter((l) => done.has(l.id)).length
  function markDone(id) { setDone((d) => { const s = new Set(d); s.add(id); writeDone(userId, s); return s }) }
  // Dars tugaganda XP (o'quvchi, ustoz, admin) — faqat birinchi marta
  function complete(l, acc = 1) {
    const first = !done.has(l.id)
    markDone(l.id)
    if (first && award && EARNS_XP(user?.role)) award({ activity: 'lesson', accuracy: Math.round(acc * 100) / 100, ref: 'course-' + l.id, topic: l.module?.title || 'Course' }).catch(() => {})
  }
  useEffect(() => {
    let on = true
    api.doneRefs('course-').then((rows) => {
      const ids = Object.keys(bestFromRefs(rows, 'course-'))
      if (on && ids.length) setDone((d) => { const s = new Set([...d, ...ids]); writeDone(userId, s); return s })
    }).catch(() => {}) // tarmoq yo'q — brauzerdagi belgilar qoladi
    return () => { on = false }
  }, [userId])
  useEffect(() => { if (open) window.scrollTo({ top: 0, behavior: 'smooth' }) }, [open])

  const idx = flat.findIndex((l) => l.id === open)
  if (idx >= 0) {
    const lesson = flat[idx]
    return <LessonView key={lesson.id} lesson={lesson} color={color} soft={soft} done={done.has(lesson.id)} userId={userId}
      prev={flat[idx - 1]} next={flat[idx + 1]} onOpen={setOpen} onBack={() => setOpen(null)}
      onComplete={(acc) => complete(lesson, typeof acc === 'number' ? acc : 1)} />
  }

  const nextUp = flat.find((l) => !done.has(l.id))
  // Kunlik takrorlash: o'tilgan darslar lug'ati, Leitner bo'yicha muddati kelganlari
  const studied = flat.filter((l) => done.has(l.id)).flatMap((l) => l.vocab || [])
  if (review) return (
    <div className="card p-6 flex flex-col gap-4 max-w-3xl">
      <button className="btn-ghost h-10 self-start" onClick={() => setReview(null)}><Icon name="back" />Barcha darslar</button>
      <h2 className="text-2xl font-bold">🔁 Kunlik takrorlash</h2>
      {review.done ? (
        <div className="flex flex-col gap-3 items-start"><p className="text-lg">{review.done}</p><button className="btn-dark" onClick={() => setReview(null)}>Darslarga qaytish</button></div>
      ) : <Cards vocab={review.vocab} userId={userId} color={color} onFinish={(pct, note) => setReview({ ...review, done: note })} />}
    </div>
  )
  const due = dueCount(userId, studied)
  return (
    <div className="flex flex-col gap-6">
      <div className="card p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="eyebrow">{course.eyebrow}</p><h2 className="text-2xl sm:text-3xl font-bold">{course.title}</h2><p className="text-muted mt-1 max-w-2xl">{course.intro}</p></div>
          <div className="text-right"><span className="font-display text-4xl font-bold">{nDone}</span><span className="text-muted font-semibold"> / {total} dars</span></div>
        </div>
        <Bar pct={(nDone / total) * 100} color={color} h={10} />
        {nextUp && <button className="btn-dark self-start" onClick={() => setOpen(nextUp.id)}><Icon name="arrow" />{nDone ? 'Davom etish' : 'Boshlash'}: {nextUp.title}</button>}
        {!nextUp && <p className="chip bg-green-100 text-green-800 self-start">Barcha darslar tugatildi — endi to‘liq testlarni ishlang!</p>}
        {studied.length >= 4 && (
          <div className="rounded-2xl p-4 flex flex-wrap items-center gap-3" style={{ background: tint(soft) }}>
            <span className="text-2xl" aria-hidden="true">🔁</span>
            <span className="flex-1 min-w-[200px]"><span className="block font-bold">Kunlik takrorlash</span><span className="block text-sm text-ink/75">{due ? `Bugun ${due} ta so‘zni takrorlash vaqti keldi (oraliq takrorlash usuli).` : 'Bugungi takrorlash bajarildi. Ertaga yangi so‘zlar qaytadi.'}</span></span>
            <button className="btn-dark h-11" onClick={() => setReview({ vocab: studied })}>{due ? 'Takrorlash' : 'Baribir mashq qilish'}</button>
          </div>
        )}
      </div>

      {course.roadmap && (
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
          {course.roadmap.map(([t, d]) => <div key={t} className="rounded-2xl p-4" style={{ background: tint(soft) }}><p className="font-bold" style={{ color: tone(color) }}>{t}</p><p className="text-[14px] text-ink/80 mt-1 leading-relaxed">{d}</p></div>)}
        </div>
      )}

      {course.modules.map((m) => {
        const md = m.lessons.filter((l) => done.has(l.id)).length
        return (
          <section key={m.id} className="flex flex-col gap-3" aria-labelledby={`mod-${m.id}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id={`mod-${m.id}`} className="text-xl font-bold">{m.title} {m.tag && <span className="chip ml-1 align-middle text-white" style={{ background: color }}>{m.tag}</span>}</h3>
              <span className="text-sm text-muted font-semibold">{md}/{m.lessons.length}</span>
            </div>
            {m.desc && <p className="text-muted text-[15px] -mt-1">{m.desc}</p>}
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]">
              {m.lessons.map((l, i) => (
                <button key={l.id} onClick={() => setOpen(l.id)} className="card p-4 text-left flex gap-3 items-start hover:border-ink transition">
                  <span className="w-10 h-10 rounded-xl grid place-items-center font-bold shrink-0" style={done.has(l.id) ? { background: color, color: '#fff' } : { background: tint(soft), color: tone(color) }}>
                    {done.has(l.id) ? <Icon name="check" size={18} /> : i + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold leading-snug">{l.title}</span>
                    <span className="block text-[13px] text-muted mt-0.5">{l.level} · {l.minutes} daqiqa{l.practice?.length ? ` · ${l.practice.length} savol` : ''}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function LessonView({ lesson, color, soft, done, prev, next, onOpen, onBack, onComplete, userId }) {
  const [checked, setChecked] = useState(false)
  const needsQuiz = lesson.practice?.length > 0
  return (
    <LookupProvider>
      <div className="flex flex-col gap-5 max-w-4xl">
        <button className="btn-ghost h-10 self-start" onClick={onBack}><Icon name="back" />Barcha darslar</button>
        <header className="rounded-[24px] p-6 sm:p-8" style={{ background: tint(soft) }}>
          <p className="eyebrow">{lesson.module.title} · {lesson.level} · {lesson.minutes} daqiqa</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-1">{lesson.title}</h2>
          {lesson.goal && <p className="mt-3 text-ink/80 leading-relaxed"><strong style={{ color: tone(color) }}>Maqsad:</strong> {lesson.goal}</p>}
        </header>

        {lesson.sections?.map((s, i) => <Section key={i} s={s} color={color} />)}

        {lesson.vocab?.length > 0 && (
          <div className="card p-6 flex flex-col gap-3">
            <h3 className="text-xl font-bold">Lug‘at</h3>
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {lesson.vocab.map(([en, uz]) => (
                <div key={en} className="flex gap-2 items-start">
                  <button onClick={() => speak(en)} className="p-2.5 -mx-2.5 -mt-2 -mb-2.5 shrink-0 hover:opacity-70" style={{ color: tone(color) }} aria-label={`${en} — talaffuz`}><Icon name="speaker" size={16} /></button>
                  <span><dt className="inline font-semibold">{en}</dt> <dd className="inline text-muted">— {uz}</dd></span>
                </div>
              ))}
            </dl>
          </div>
        )}

        {lesson.passage && (
          <article className="card p-6 sm:p-8">
            <p className="eyebrow mb-1">Matn · notanish so‘zni bosing</p>
            <h3 className="text-2xl font-bold mb-3">{lesson.passage.title}</h3>
            {lesson.passage.paragraphs.map(([k, p]) => <p key={k} className="leading-relaxed mb-3 text-[16px]">{k && <strong className="mr-2" style={{ color: tone(color) }}>{k}</strong>}<LookupText text={p} /></p>)}
            <MarkedWords />
          </article>
        )}

        {lesson.audio && <Audio audio={lesson.audio} color={color} />}

        {needsQuiz && (
          <div className="card p-6 flex flex-col gap-3">
            <h3 className="text-xl font-bold">Mashq</h3>
            {lesson.practiceNote && <p className="text-sm text-muted">{lesson.practiceNote}</p>}
            <QuizBlock questions={lesson.practice} onDone={(s, t) => { setChecked(true); if (s / t >= 0.6) onComplete(s / t) }} />
          </div>
        )}

        {lesson.task && <Task task={lesson.task} color={color} onDone={() => onComplete(1)} />}

        <LessonGames lesson={lesson} userId={userId} color={color} />

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          {!done && (!needsQuiz || checked) && <button className="btn-dark" onClick={() => onComplete(1)}><Icon name="check" />Darsni tugatdim</button>}
          {!done && needsQuiz && !checked && <span className="text-sm text-muted">Mashqda 60% va undan ko‘p to‘g‘ri javob — dars avtomatik tugatiladi.</span>}
          {done && <span className="chip bg-green-100 text-green-800">✓ Dars tugatilgan</span>}
          <span className="flex-1" />
          {prev && <button className="btn-ghost h-11" onClick={() => onOpen(prev.id)}><Icon name="back" />Oldingi</button>}
          {next && <button className="btn-ghost h-11" onClick={() => onOpen(next.id)}>Keyingi: {next.title}<Icon name="arrow" /></button>}
        </div>
      </div>
    </LookupProvider>
  )
}

function Section({ s, color }) {
  return (
    <div className={`card p-6 flex flex-col gap-3 ${s.tone === 'tip' ? 'border-2' : ''}`} style={s.tone === 'tip' ? { borderColor: color } : undefined}>
      {s.h && <h3 className="text-xl font-bold">{s.tone === 'tip' && <span style={{ color: tone(color) }}>★ </span>}{s.h}</h3>}
      {s.p && (Array.isArray(s.p) ? s.p : [s.p]).map((t, i) => <p key={i} className="leading-relaxed text-ink/85">{t}</p>)}
      {s.list && <ul className="flex flex-col gap-1.5">{s.list.map((t, i) => <li key={i} className="flex gap-2 leading-relaxed"><span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />{t}</li>)}</ul>}
      {s.table && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px] min-w-[420px]">
            <thead><tr className="border-b border-line">{s.table[0].map((c) => <th key={c} className="py-2 pr-3">{c}</th>)}</tr></thead>
            <tbody>{s.table.slice(1).map((r, i) => <tr key={i} className="border-b border-line last:border-0 align-top">{r.map((c, k) => <td key={k} className={`py-2 pr-3 ${k === 0 ? 'font-semibold' : ''}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {s.ex && (
        <ul className="flex flex-col gap-2">
          {s.ex.map(([en, uz], i) => (
            <li key={i} className="rounded-2xl bg-paper px-4 py-3 flex gap-3 items-start">
              <button onClick={() => speak(en)} className="p-2.5 -mx-2.5 -mt-2 -mb-2.5 shrink-0 hover:opacity-70" style={{ color: tone(color) }} aria-label="Eshitish"><Icon name="speaker" size={18} /></button>
              <span><span className="block font-semibold">{en}</span>{uz && <span className="block text-[14px] text-muted">{uz}</span>}</span>
            </li>
          ))}
        </ul>
      )}
      {s.model && (
        <div className="rounded-2xl bg-paper p-4 sm:p-5 flex flex-col gap-3">
          <p className="eyebrow">{s.modelLabel || 'Namuna javob'}</p>
          {s.model.map((t, i) => <p key={i} className="leading-relaxed text-[15px]"><LookupText text={t} /></p>)}
        </div>
      )}
    </div>
  )
}

function Audio({ audio, color }) {
  const [playing, setPlaying] = useState(false)
  const [show, setShow] = useState(false)
  const ok = ttsSupported()
  useEffect(() => () => stopSpeaking(), [])
  function toggle() {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    speakDialog(audio.script, { onEnd: () => setPlaying(false) }); setPlaying(true)
  }
  return (
    <div className="card p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={toggle} disabled={!ok} className="w-16 h-16 rounded-full text-white grid place-items-center shadow-chunk disabled:opacity-40" style={{ background: color }} aria-label={playing ? 'To‘xtatish' : 'Audioni eshitish'}>
          <Icon name={playing ? 'x' : 'speaker'} size={30} />
        </button>
        <div className="flex-1 min-w-[200px]"><h3 className="text-xl font-bold">{audio.title}</h3><p className="text-sm text-muted">Avval savollarni o‘qing, keyin tinglang.</p>{!ok && <p className="text-sm text-red-700">Brauzeringiz ovozli o‘qishni qo‘llamaydi — Chrome yoki Edge’dan foydalaning.</p>}</div>
        <button className="btn-ghost h-10" onClick={() => setShow(!show)}>{show ? 'Matnni yashirish' : 'Matnni ko‘rish'}</button>
      </div>
      {show && <div className="flex flex-col gap-1.5 text-[15px] border-t border-line pt-3">{audio.script.map(([w, l], i) => <p key={i}><strong className="mr-2" style={{ color: tone(color) }}>{audio.names[w]}:</strong>{l}</p>)}</div>}
    </div>
  )
}

function Task({ task, color, onDone }) {
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const [left, setLeft] = useState(0)
  useEffect(() => { if (!left) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left])
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  if (task.type === 'speak') {
    return (
      <div className="card p-6 flex flex-col gap-3">
        <h3 className="text-xl font-bold">Og‘zaki topshiriq</h3>
        <p className="leading-relaxed font-semibold">{task.prompt}</p>
        {task.points && <ul className="list-disc pl-6">{task.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-ghost h-11" onClick={() => speak(task.prompt)}><Icon name="speaker" />Savolni eshitish</button>
          <button className="btn-dark" onClick={() => setLeft(task.seconds || 60)}><Icon name="clock" />Taymer: {task.seconds || 60} soniya</button>
          {left > 0 && <span className="font-display text-3xl font-bold" aria-live="polite" style={{ color: tone(color) }}>{left}</span>}
        </div>
        <p className="text-sm text-muted">Javobingizni telefoningizga yozib oling va qayta tinglang: pauzalar, “ee…” lar va takrorlangan so‘zlarni sanang.</p>
      </div>
    )
  }
  return (
    <div className="card p-6 flex flex-col gap-3">
      <h3 className="text-xl font-bold">Yozma topshiriq</h3>
      <p className="bg-paper rounded-2xl p-4 leading-relaxed">{task.prompt}</p>
      <label htmlFor="course-task" className="text-sm font-semibold">Javobingiz (kamida {task.minWords} so‘z)</label>
      <textarea id="course-task" rows={10} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-2xl border border-line p-4 text-[16px] leading-relaxed outline-none focus:border-indigo resize-y" placeholder="Inglizcha yozing. Xatboshilar orasida bo‘sh qator qoldiring." />
      <div className="flex flex-wrap justify-between items-center gap-3">
        <span className={`font-semibold text-sm ${words >= task.minWords ? 'text-green-700' : 'text-muted'}`}>{words} / {task.minWords} so‘z</span>
        <button className="btn-indigo" disabled={words < Math.min(40, task.minWords)} onClick={() => { setRes(reviewWriting(text, task.minWords)); onDone() }}><Icon name="check" />Tekshirish</button>
      </div>
      {res && (
        <div className="border-t border-line pt-3 flex flex-col gap-2">
          <p className="font-bold">Taxminiy band: <span className="font-display text-3xl">{res.overall}</span></p>
          {res.criteria.map((c) => <div key={c.name} className="flex justify-between text-sm"><span>{c.name}</span><strong>{c.score}</strong></div>)}
          {res.mistakes.map((m, i) => <p key={i} className="text-sm"><s className="text-red-700">{m.bad}</s> → <strong className="text-green-700">{m.good}</strong> — {m.why}</p>)}
          {res.tips.map((t, i) => <p key={i} className="text-sm">{t}</p>)}
          <p className="text-[13px] text-muted">Avtomatik baho taxminiy. Darsdagi namuna javob bilan solishtiring.</p>
        </div>
      )}
    </div>
  )
}
