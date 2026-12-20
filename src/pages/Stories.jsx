import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon } from '../components/ui.jsx'
import { QuizBlock } from '../components/ExamKit.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { speak, speakDialog, stopSpeaking } from '../lib/voice.js'
import { shuffleOptions } from '../lib/practice.js'
import { useGameLang, useGameText } from '../lib/gameLang.js'
import { STORIES, STORY_LEVELS } from '../data/stories.js'

// Stories: A1–C2 hikoyalari. Tarjima tili sayt tiliga qarab: ruscha tanlansa ruscha, aks holda o'zbekcha
const count = (s) => s.en.join(' ').split(/\s+/).length

export default function Stories() {
  const { id } = useParams()
  const L = useGameText().stories
  if (id) {
    const i = STORIES.findIndex((s) => s.id === id)
    return i < 0 ? <Navigate to="/practice/stories" replace /> : <Story key={id} s={STORIES[i]} next={STORIES[i + 1]} />
  }
  return (
    <div className="flex flex-col gap-10">
      <div className="gr-hero">
        <ParticleGlyph glyph="C2" />
        <div>
          <h1>Stories</h1>
          <p>{L.lede}</p>
        </div>
      </div>
      {STORY_LEVELS.map((lv) => (
        <section key={lv} className={`st-level st-${lv}`} aria-label={lv}>
          <b aria-hidden="true">{lv}</b>
          <div>
            {STORIES.filter((s) => s.level === lv).map((s) => <Cover key={s.id} s={s} L={L} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

function Cover({ s, L }) {
  const ru = useGameLang() === 'ru'
  return (
    <Link to={`/practice/stories/${s.id}`} className="st-cover">
      <span className="st-scene" aria-hidden="true">{s.scene}</span>
      <span>
        <strong>{s.title}</strong>
        <small lang={ru ? 'ru' : 'uz'}>{ru ? s.tRu : s.tUz}</small>
        <small>{L.words(count(s))}</small>
      </span>
    </Link>
  )
}

function Story({ s, next }) {
  const L = useGameText().stories
  const ru = useGameLang() === 'ru'
  const tr = ru ? s.ru : s.uz
  const [show, setShow] = useState(false)
  const qs = useMemo(() => shuffleOptions(s.questions), [s])
  useEffect(() => { window.scrollTo(0, 0); return stopSpeaking }, [])
  return (
    <article className={`st-read st-${s.level}`}>
      <Link to="/practice/stories" className="st-back"><Icon name="arrow" size={18} className="rotate-180" />{L.back}</Link>
      <header className="st-head">
        <span className="st-scene" aria-hidden="true">{s.scene}</span>
        <div>
          <p className="st-lv">{s.level}</p>
          <h1>{s.title}</h1>
          <p lang={ru ? 'ru' : 'uz'} className="st-sub">{ru ? s.tRu : s.tUz}</p>
          <div className="flex flex-wrap gap-2 mt-5">
            <button className="btn-dark" onClick={() => speakDialog(s.en.map((t) => ['F', t]))}><Icon name="speaker" size={18} />{L.listen}</button>
            <button className="btn-ghost" onClick={stopSpeaking}>{L.stop}</button>
            <button className="btn-ghost" aria-pressed={show} onClick={() => setShow(!show)}>{show ? L.hideTr : L.showTr}</button>
          </div>
        </div>
      </header>

      <div className="st-text">
        {s.en.map((p, i) => (
          <div key={i} className="st-p">
            <button onClick={() => speak(p)} aria-label={L.para(i + 1)}><Icon name="speaker" size={18} /></button>
            <div>
              <p lang="en">{p}</p>
              {show && <p lang={ru ? 'ru' : 'uz'} className="st-tr">{tr[i]}</p>}
            </div>
          </div>
        ))}
      </div>

      <section className="st-block">
        <h2>{L.vocab}</h2>
        <ul className="st-words">
          {s.words.map(([en, uz, r]) => (
            <li key={en}>
              <button onClick={() => speak(en)} aria-label={L.say(en)}><Icon name="speaker" size={16} /></button>
              <b lang="en">{en}</b>
              <span lang={ru ? 'ru' : 'uz'}>{ru ? r : uz}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="st-block">
        <h2>{L.test}</h2>
        <QuizBlock key={s.id} questions={qs} />
      </section>

      {next && <Link to={`/practice/stories/${next.id}`} className="st-next"><span>{L.next}</span><strong>{next.level} {next.title}</strong></Link>}
    </article>
  )
}
