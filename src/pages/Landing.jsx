import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, speak } from '../components/ui.jsx'
import { wordOfDay, dayNumber } from '../data/wordOfDay.js'
import PublicLayout from '../components/PublicLayout.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { gradeLessons } from '../lib/quiz.js'
import { SECTIONS } from './Practice.jsx'
import { useGameLang, useGameText } from '../lib/gameLang.js'

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1)

const BANDS = [['kids', 1, 4], ['mid', 5, 7], ['exam', 8, 11]]

export default function Landing() {
  const { user } = useApp()
  const L = useGameText().home
  return (
    <PublicLayout night langs>
      <Hero />

      <section id="lessons" aria-label={L.grades} className="scroll-mt-[68px]">
        {BANDS.map(([k, from, to]) => (
          <div key={k} className={`lp-band lp-band-${k}`}>
            <div className="lp-wrap">
              <div>
                <h2>{L.bands[k][0]}</h2>
                <p>{L.bands[k][1]}</p>
              </div>
              <ul>
                {GRADES.slice(from - 1, to).map((g) => {
                  const ls = gradeLessons(g)
                  return (
                    <li key={g}>
                      <Link to={`/class/${g}`}>
                        <b>{g}</b>
                        <span>{L.grade(g)}</span>
                        <small>{L.gradeStat(ls.length, ls.reduce((a, l) => a + l.words.length, 0))}</small>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        ))}
      </section>

      <section className="lp-practice">
        <div className="lp-wrap">
          <div className="lp-practice-head">
            <h2>English Practice</h2>
            <p className="text-muted">{L.practice}</p>
            <Link to="/practice" className="btn-indigo h-14 px-7 text-base">{L.practiceGo}</Link>
          </div>
          <ul className="border-line">
            {SECTIONS.map((s) => (
              <li key={s.id} className="border-line">
                <Link to={`/practice/${s.id}`} style={{ '--c': s.color }}>
                  <b>{s.title}</b><span className="text-muted">{L.skills[s.id]}</span><small className="text-muted">{L.items(s.items().length)}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label={L.games} className="lp-games">
        <Link to="/pick" className="lp-game lp-game-pick">
          <h2>Pick a Number</h2>
          <p>{L.pick}</p>
          <span className="lp-go">{L.pickGo}</span>
          <span className="lp-envs" aria-hidden="true">
            {[7, 12, 3, 18, 5, 20].map((n, i) => (
              <span key={n} className={`pick-env ${i === 1 ? 'is-open' : ''}`}><span className="pick-body" /><span className="pick-flap" /><span className="pick-seal">{n}</span></span>
            ))}
          </span>
        </Link>
        <Link to="/wheel" className="lp-game lp-game-wheel">
          <h2>Spin the Wheel</h2>
          <p>{L.wheel}</p>
          <span className="lp-go">{L.wheelGo}</span>
          <span className="lp-wheel" aria-hidden="true" />
        </Link>
      </section>

      <section className="lp-exams">
        <div className="lp-wrap">
          <Exam to="/ielts" title="IELTS" go={user ? L.open : L.locked} locked={!user} text={L.ielts} />
          <Exam to="/cefr" title="CEFR" go={user ? L.open : L.locked} locked={!user} text={L.cefr} />
          {!user && (
            <div className="lp-account">
              <p><b>{L.more}</b> {L.moreText}</p>
              <Link to="/login" className="btn-lime h-14 px-7 text-base">{L.moreGo}</Link>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  )
}

// Bosh sahna: zarralar ZIS belgisidan sinf raqamlariga aylanadi. Raqamga olib borilsa, o'sha sinf yig'iladi.
function Hero() {
  const L = useGameText().home
  const [g, setG] = useState(0)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (held || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setG((g + 1) % 12), g ? 3200 : 4600)
    return () => clearTimeout(t)
  }, [g, held])
  const hold = (n) => ({ onMouseEnter: () => { setHeld(true); setG(n) }, onFocus: () => { setHeld(true); setG(n) } })
  return (
    <section className="lp-hero">
      <p className="lp-word" aria-hidden="true">ENGLISH</p>
      <ParticleGlyph glyph={g ? String(g) : 'zis'} className="lp-glyph" />
      <div className="lp-hero-text">
        <div className="lp-lede">
          <h1>{L.h1}</h1>
          <p>{L.lede}</p>
        </div>
        <WordOfDay />
      </div>
      <nav aria-label={L.rail} className="lp-rail" onMouseLeave={() => setHeld(false)} onBlur={() => setHeld(false)}>
        {GRADES.map((n) => (
          <Link key={n} to={`/class/${n}`} aria-label={L.grade(n)} className={n === g ? 'is-on' : ''} {...hold(n)}>{n}</Link>
        ))}
      </nav>
    </section>
  )
}

function Exam({ to, title, text, go, locked }) {
  return (
    <Link to={to} className="lp-exam">
      <h2>{title}</h2>
      <p>{text}</p>
      <span className="lp-go">{locked && <Icon name="lock" size={16} />}{go}</span>
    </Link>
  )
}

// Kun so'zi: har kuni yangi so'z; strelkalar bilan oldingi kunlarni ko'rish mumkin (kelajakdagilarini emas)
function WordOfDay() {
  const L = useGameText().home
  const ru = useGameLang() === 'ru' // inglizcha tanlansa ham tarjima o'zbekcha qoladi: o'quvchi ma'nosini bilsin
  const today = dayNumber()
  const [day, setDay] = useState(today)
  const w = wordOfDay(day)
  return (
    <article aria-label={L.wod} className="lp-wod">
      <header>
        <span>{L.wod}</span>
        <button onClick={() => setDay(day - 1)} aria-label={L.prev}><Icon name="arrow" size={18} className="rotate-180" /></button>
        <span aria-live="polite">{day === today ? L.today : L.date(w.date)}</span>
        <button onClick={() => setDay(day + 1)} disabled={day >= today} aria-label={L.next}><Icon name="arrow" size={18} /></button>
      </header>
      <p className="lp-wod-word">
        <strong>{w.en}</strong>
        <button onClick={() => speak(w.en)} aria-label={L.say(w.en)}><Icon name="speaker" size={22} /></button>
      </p>
      <p><span className="lp-ipa">/{w.ipa}/</span> <span lang={ru ? 'ru' : 'uz'}>{ru ? w.ru : w.uz}</span></p>
      <button className="lp-wod-ex" onClick={() => speak(w.ex)}>{w.ex}<small lang={ru ? 'ru' : 'uz'}>{ru ? w.exRu : w.exUz}</small></button>
    </article>
  )
}
