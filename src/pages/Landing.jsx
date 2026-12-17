import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, speak } from '../components/ui.jsx'
import { wordOfDay, dayNumber } from '../data/wordOfDay.js'
import PublicLayout from '../components/PublicLayout.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { gradeLessons } from '../lib/quiz.js'
import { SECTIONS } from './Practice.jsx'

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1)

const BANDS = [
  ['kids', 1, 4, 'O‘yin orqali', 'Rasmli so‘zlar, tinglash, sharlar va juftini topish. Har bir so‘z ovoz bilan aytiladi.'],
  ['mid', 5, 7, 'Darslik va grammatika', 'Darslik unitlari bo‘yicha lug‘at, tinglab yozish va qoidalar.'],
  ['exam', 8, 11, 'Imtihonga tayyorgarlik', 'Murakkab matnlar, yozma ishlar va imtihon uslubidagi topshiriqlar.'],
]

export default function Landing() {
  const { user } = useApp()
  return (
    <PublicLayout night>
      <Hero />

      <section id="lessons" aria-label="Sinflar" className="scroll-mt-[68px]">
        {BANDS.map(([k, from, to, title, text]) => (
          <div key={k} className={`lp-band lp-band-${k}`}>
            <div className="lp-wrap">
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              <ul>
                {GRADES.slice(from - 1, to).map((g) => {
                  const ls = gradeLessons(g)
                  return (
                    <li key={g}>
                      <Link to={`/class/${g}`}>
                        <b>{g}</b>
                        <span>{g}-sinf</span>
                        <small>{ls.length} dars, {ls.reduce((a, l) => a + l.words.length, 0)} so‘z</small>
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
            <p className="text-muted">Yangi boshlovchidan B2 gacha. Javobdan keyin xato va to‘g‘ri variant darhol ko‘rinadi. Login shart emas.</p>
            <Link to="/practice" className="btn-indigo h-14 px-7 text-base">Mashqni boshlash</Link>
          </div>
          <ul className="border-line">
            {SECTIONS.map((s) => (
              <li key={s.id} className="border-line">
                <Link to={`/practice/${s.id}`} style={{ '--c': s.color }}>
                  <b>{s.title}</b><span className="text-muted">{s.uz}</span><small className="text-muted">{s.items().length} ta</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Sinf uchun o‘yinlar" className="lp-games">
        <Link to="/pick" className="lp-game lp-game-pick">
          <h2>Pick a Number</h2>
          <p>Har raqam ortida bitta savol. O‘z savollaringizni yozing yoki Word fayldan yuklang.</p>
          <span className="lp-go">O‘ynash</span>
          <span className="lp-envs" aria-hidden="true">
            {[7, 12, 3, 18, 5, 20].map((n, i) => (
              <span key={n} className={`pick-env ${i === 1 ? 'is-open' : ''}`}><span className="pick-body" /><span className="pick-flap" /><span className="pick-seal">{n}</span></span>
            ))}
          </span>
        </Link>
        <Link to="/wheel" className="lp-game lp-game-wheel">
          <h2>Spin the Wheel</h2>
          <p>Doskaga kim chiqadi? Ismlarni yozing va aylantiring, g‘ildirak o‘zi tanlaydi.</p>
          <span className="lp-go">Aylantirish</span>
          <span className="lp-wheel" aria-hidden="true" />
        </Link>
      </section>

      <section className="lp-exams">
        <div className="lp-wrap">
          <Exam to="/ielts" title="IELTS" user={user} text="Reading, Listening, Writing va Speaking mashqlari, band kalkulyatori va strategiyalar." />
          <Exam to="/cefr" title="CEFR" user={user} text="A1 dan C2 gacha darajalar, 24 savollik daraja testi va Multilevel ball shkalasi." />
          {!user && (
            <div className="lp-account">
              <p><b>O‘quvchi hisobi bilan ko‘proq.</b> Natijalar saqlanadi, XP, kunlik zanjir, liga va duel ochiladi, o‘qituvchi yutuqlaringizni ko‘radi.</p>
              <Link to="/login" className="btn-lime h-14 px-7 text-base">Hisobga kirish</Link>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  )
}

// Bosh sahna: zarralar ZIS belgisidan sinf raqamlariga aylanadi. Raqamga olib borilsa, o'sha sinf yig'iladi.
function Hero() {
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
          <h1><span>1-sinfdan</span> <span>11-sinfgacha</span> ingliz tili</h1>
          <p>Sinfingizni tanlang va darhol boshlang. Bepul, ro‘yxatdan o‘tish shart emas.</p>
        </div>
        <WordOfDay />
      </div>
      <nav aria-label="Sinfni tanlang" className="lp-rail" onMouseLeave={() => setHeld(false)} onBlur={() => setHeld(false)}>
        {GRADES.map((n) => (
          <Link key={n} to={`/class/${n}`} aria-label={`${n}-sinf`} className={n === g ? 'is-on' : ''} {...hold(n)}>{n}</Link>
        ))}
      </nav>
    </section>
  )
}

function Exam({ to, title, text, user }) {
  return (
    <Link to={to} className="lp-exam">
      <h2>{title}</h2>
      <p>{text}</p>
      <span className="lp-go">{user ? 'Ochish' : <><Icon name="lock" size={16} />Login bilan kirish</>}</span>
    </Link>
  )
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

// Kun so'zi: har kuni yangi so'z; strelkalar bilan oldingi kunlarni ko'rish mumkin (kelajakdagilarini emas)
function WordOfDay() {
  const today = dayNumber()
  const [day, setDay] = useState(today)
  const w = wordOfDay(day)
  const label = day === today ? 'Bugun' : `${w.date.getUTCDate()}-${MONTHS[w.date.getUTCMonth()]}`
  return (
    <article aria-label="Kun so‘zi" className="lp-wod">
      <header>
        <span>Kun so‘zi</span>
        <button onClick={() => setDay(day - 1)} aria-label="Oldingi kun so‘zi"><Icon name="arrow" size={18} className="rotate-180" /></button>
        <span aria-live="polite">{label}</span>
        <button onClick={() => setDay(day + 1)} disabled={day >= today} aria-label="Keyingi kun so‘zi"><Icon name="arrow" size={18} /></button>
      </header>
      <p className="lp-wod-word">
        <strong>{w.en}</strong>
        <button onClick={() => speak(w.en)} aria-label={`${w.en} so‘zini tinglash`}><Icon name="speaker" size={22} /></button>
      </p>
      <p><span className="lp-ipa">/{w.ipa}/</span> {w.uz}</p>
      <button className="lp-wod-ex" onClick={() => speak(w.ex)}>{w.ex}<small>{w.exUz}</small></button>
    </article>
  )
}
