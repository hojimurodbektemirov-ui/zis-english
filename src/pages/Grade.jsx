import { Link, Navigate, useParams } from 'react-router-dom'
import { gradeLessons } from '../lib/quiz.js'
import { BOOKS } from '../data/content.js'
import { Icon, speak } from '../components/ui.jsx'
import { GRADE_STYLE } from '../components/PublicLayout.jsx'
import { PrimaryGrade } from './Primary.jsx'

// Ochiq sinf sahifasi: barcha unitlar, so'zlar (bosib eshitish) va dars tugmasi. Login shart emas.
export default function Grade() {
  const g = +useParams().grade
  if (!(g >= 1 && g <= 11)) return <Navigate to="/" />
  if (g <= 4) return <PrimaryGrade g={g} />
  const st = GRADE_STYLE(g)
  const lessons = gradeLessons(g)
  const kid = g <= 4
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Sinflar" className="flex gap-1.5 overflow-x-auto pb-1">
        {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
          <Link key={n} to={`/class/${n}`} aria-current={n === g ? 'page' : undefined} className={`shrink-0 h-10 min-w-10 px-3 rounded-xl grid place-items-center font-semibold ${n === g ? 'bg-ink text-white' : 'bg-white border border-line text-muted hover:text-ink'}`}>{n}</Link>
        ))}
      </nav>

      <section className={`${st.bg} rounded-[28px] p-7 sm:p-9 flex flex-wrap items-end gap-6`}>
        <span className={`font-display text-[96px] leading-[.85] font-bold tracking-[-0.05em] ${st.num}`}>{g}</span>
        <div className="flex-1 min-w-[220px]">
          <p className="text-sm font-bold uppercase tracking-wide opacity-70">{st.band}</p>
          <h1 className="text-4xl font-bold">{g}-sinf · English</h1>
          <p className="opacity-80 mt-1">{kid ? 'Rasmli so‘zlar, tinglash va juftini topish o‘yinlari.' : `${BOOKS[g]?.book} · lug‘at, tinglash, yozish va grammatika.`} {lessons.length} ta dars.</p>
        </div>
      </section>

      <ol className="flex flex-col gap-4">
        {lessons.map((l) => (
          <li key={l.id} className="card p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start gap-4">
              <span className="w-12 h-12 rounded-2xl grid place-items-center font-display font-bold text-lg text-white shrink-0" style={{ background: l.color || (g <= 7 ? '#4338CA' : '#0B1020') }}>{l.n}</span>
              <div className="flex-1 min-w-[200px]">
                <h2 className={`text-2xl font-bold leading-tight ${kid ? 'font-kid' : ''}`}>{kid ? l.title : `Unit ${l.n} · ${l.title}`}</h2>
                {l.topic && <p className="text-muted text-[15px]">Grammatika: <strong className="text-ink">{l.topic}</strong></p>}
                {l.phrase && (
                  <button onClick={() => speak(l.phrase)} className="mt-1 text-[15px] text-indigo font-semibold inline-flex items-center gap-1.5 text-left"><Icon name="speaker" size={16} />“{l.phrase}”</button>
                )}
              </div>
              <Link to={`/class/${g}/lesson/${l.kind}/${l.id}`} className={kid ? 'kid-btn bg-grass text-white h-12 px-6 inline-flex items-center gap-2' : 'btn-dark'}>Darsni boshlash <Icon name="arrow" size={18} /></Link>
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="So‘zlar">
              {l.words.map((w) => (
                <li key={w.en}>
                  <button onClick={() => speak(w.en)} title="Tinglash" className="h-10 pl-2.5 pr-3 rounded-xl bg-paper hover:bg-indigo-soft flex items-center gap-2 text-[15px]">
                    {w.pic ? <span className="text-xl">{w.pic}</span> : <Icon name="speaker" size={15} className="text-muted" />}
                    <strong>{w.en}</strong><span className="text-muted">— {w.uz}</span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className="card p-6 flex flex-wrap items-center gap-4">
        <p className="flex-1 min-w-[240px] text-muted">Bu darslar hamma uchun ochiq. O‘quvchi hisobi bilan kirsangiz — XP, kunlik zanjir, lug‘at takrori, duel va ligalar ham ochiladi.</p>
        <Link to="/login" className="btn-ghost">O‘quvchi sifatida kirish</Link>
      </div>
    </div>
  )
}
