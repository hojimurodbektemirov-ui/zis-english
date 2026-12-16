import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, speak } from '../components/ui.jsx'
import { wordOfDay, dayNumber } from '../data/wordOfDay.js'
import PublicLayout, { GRADE_STYLE } from '../components/PublicLayout.jsx'
import { gradeLessons } from '../lib/quiz.js'

const GRADES = Array.from({ length: 11 }, (_, i) => i + 1)

const HABITS = [
  ['book', 'Ro‘yxatdan o‘tmasdan', '1–11-sinf darslari hamma uchun ochiq: sinfni tanlang va darhol boshlang.'],
  ['speaker', 'Tinglash va talaffuz', 'Har bir so‘zni bosib eshitish mumkin. Mashqlarda tinglab tanlash bor.'],
  ['bolt', 'Tezkor natija', 'Javobdan keyin darhol to‘g‘ri/noto‘g‘ri va qisqa tushuntirish.'],
  ['trophy', 'Hisob bilan — ko‘proq', 'O‘quvchi hisobi bilan XP, kunlik zanjir, liga, duel va o‘qituvchi nazorati.'],
]

export default function Landing() {
  const { user } = useApp()
  return (
    <PublicLayout wide>
      <div className="flex flex-col gap-14">
        <section className="relative overflow-hidden bg-ink text-white rounded-[32px] p-8 sm:p-12">
          <div className="absolute -right-24 -top-32 w-[420px] h-[420px] rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute right-10 -top-10 w-[260px] h-[260px] rounded-full border border-lime/30" aria-hidden="true" />
          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] items-center">
          <div className="max-w-[720px]">
            <p className="chip bg-lime/15 text-lime mb-5">Bepul · login talab qilinmaydi</p>
            <h1 className="text-[40px] sm:text-[58px] leading-[1.03] font-bold tracking-[-0.035em]">ENGLISH lessons<br /><span className="text-lime">1-sinfdan 11-sinfgacha</span></h1>
            <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-[#B7BED0]">Sinfingizni tanlang — lug‘at, tinglash, grammatika va yozish mashqlari darhol ochiladi. IELTS va CEFR tayyorgarlik bo‘limlari esa login va parol bilan.</p>
            <a href="#lessons" className="btn-lime h-14 px-7 text-base mt-8">Sinfni tanlash <Icon name="arrow" /></a>
          </div>
          <WordOfDay />
          </div>
        </section>

        <section id="lessons" className="flex flex-col gap-6 scroll-mt-24">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div><p className="eyebrow mb-1">English class · hamma uchun ochiq</p><h2 className="text-4xl font-bold">Ingliz tili darslari</h2></div>
            <p className="max-w-sm text-muted">Kirish shart emas. Natijalarni saqlash va XP yig‘ish uchun o‘quvchi hisobi bilan kiring.</p>
          </div>
          <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(200px,100%),1fr))]">
            {GRADES.map((g) => {
              const st = GRADE_STYLE(g)
              const ls = gradeLessons(g)
              const words = ls.reduce((a, l) => a + l.words.length, 0)
              return (
                <li key={g}>
                  <Link to={`/class/${g}`} className={`${st.bg} rounded-[28px] p-6 min-h-[210px] flex flex-col gap-2 transition hover:-translate-y-1 hover:shadow-chunk`}>
                    <span className={`font-display text-[72px] leading-[.9] font-bold tracking-[-0.05em] ${st.num}`}>{g}</span>
                    <span className="font-bold text-xl">{g}-sinf</span>
                    <span className="text-sm opacity-75">{st.band}</span>
                    <span className="mt-auto flex items-center justify-between text-sm font-semibold"><span className="opacity-80">{ls.length} dars · {words} so‘z</span><Icon name="arrow" size={18} /></span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <Link to="/practice" className="bg-[#EEF0FF] rounded-[28px] p-8 flex flex-col gap-5 transition hover:-translate-y-1 hover:shadow-chunk">
            <div className="flex-1 flex flex-col gap-2">
              <p className="eyebrow">Ochiq · login shart emas</p>
              <span className="font-display text-5xl font-bold tracking-[-0.03em] text-indigo">English Practice</span>
              <p className="text-ink/80 leading-relaxed max-w-2xl">Listening, Reading, Grammar, Vocabulary, Word Skills, Speaking, Writing, diktant, tinglab-takrorlash va Business English — Beginner’dan B2 gacha, javoblari bilan.</p>
            </div>
            <span className="btn-dark self-start mt-auto">Mashq qilish <Icon name="arrow" size={18} /></span>
          </Link>
          <Link to="/pick" className="bg-ink text-white rounded-[28px] p-8 flex flex-col gap-5 transition hover:-translate-y-1 hover:shadow-chunk">
            <span className="font-display text-5xl font-bold tracking-[-0.03em] text-lime">Pick a Number</span>
            <p className="text-white/80 leading-relaxed">Intellektual o‘yin: har raqam ortida bitta savol. O‘z savollaringizni yozing yoki Word fayl yuklang.</p>
            <span className="btn-lime self-start mt-auto">O‘ynash <Icon name="arrow" size={18} /></span>
          </Link>
          <Link to="/wheel" className="bg-indigo text-white rounded-[28px] p-8 flex flex-col gap-5 transition hover:-translate-y-1 hover:shadow-chunk">
            <span className="font-display text-5xl font-bold tracking-[-0.03em]">Spin the Wheel</span>
            <p className="text-white/85 leading-relaxed">Doskaga kim chiqadi? Ismlarni yozing, g‘ildirakni aylantiring — u o‘zi tanlaydi.</p>
            <span className="btn bg-white text-[#0B1020] self-start mt-auto">Aylantirish <Icon name="arrow" size={18} /></span>
          </Link>
        </section>

        <section className="flex flex-col gap-6">
          <div><p className="eyebrow mb-1">Imtihonga tayyorgarlik</p><h2 className="text-4xl font-bold">IELTS va CEFR</h2></div>
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
            <ExamCard to="/ielts" title="IELTS" user={user} color="bg-[#E6F6F3]" accent="text-teal"
              text="Reading, Listening, Writing va Speaking mashqlari, band kalkulyatori va strategiyalar." items={['Reading passage + savollar', 'Listening (audio)', 'Writing Task 1 va Task 2 tekshiruvi', 'Speaking Part 1–3 taymer bilan']} />
            <ExamCard to="/cefr" title="CEFR" user={user} color="bg-[#FFF1EC]" accent="text-flame"
              text="A1 dan C2 gacha darajalar, daraja aniqlash testi va Multilevel imtihoni haqida." items={['24 savollik daraja testi', 'Har daraja uchun “men qila olaman” ro‘yxati', 'Daraja bo‘yicha grammatika', 'Multilevel ball shkalasi']} />
          </div>
        </section>

        <section className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))]">
          {HABITS.map(([i, t, d]) => (
            <div key={t} className="card p-6 flex flex-col gap-3">
              <span className="w-12 h-12 rounded-2xl bg-paper grid place-items-center"><Icon name={i} size={24} /></span>
              <h3 className="text-lg font-bold">{t}</h3>
              <p className="text-muted leading-relaxed text-[15px]">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </PublicLayout>
  )
}

function ExamCard({ to, title, text, items, user, color, accent }) {
  return (
    <Link to={to} className={`${color} rounded-[28px] p-8 flex flex-col gap-4 transition hover:-translate-y-1 hover:shadow-chunk`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`font-display text-[64px] leading-[.9] font-bold tracking-[-0.04em] ${accent}`}>{title}</span>
        {user
          ? <span className="chip bg-green-100 text-green-800"><Icon name="check" size={14} />Ochiq</span>
          : <span className="chip bg-ink text-white"><Icon name="lock" size={14} />Login va parol</span>}
      </div>
      <p className="text-ink/80 leading-relaxed">{text}</p>
      <ul className="flex flex-col gap-1.5 text-[15px]">
        {items.map((x) => <li key={x} className="flex items-center gap-2"><Icon name="check" size={16} className={accent} />{x}</li>)}
      </ul>
      <span className="mt-auto btn-dark self-start">{user ? 'Ochish' : 'Kirish va boshlash'} <Icon name="arrow" size={18} /></span>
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
    <article aria-label="Kun so‘zi" className="relative rounded-[28px] border-2 border-lime/80 bg-[#151B2E] shadow-[0_0_48px_rgba(212,255,58,.22)] overflow-hidden">
      <header className="flex items-center gap-3 px-6 py-4 border-b border-white/10 bg-white/[.04]">
        <span className="w-11 h-11 rounded-xl bg-lime/15 text-lime grid place-items-center"><Icon name="star" size={22} /></span>
        <span className="leading-tight"><b className="block text-lime uppercase tracking-wide">Kun so‘zi</b><small className="text-[#B7BED0] text-sm">Word of the Day</small></span>
      </header>
      <div className="px-6 py-5 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <p className="flex-1 flex flex-wrap items-baseline gap-x-3"><strong className="text-[32px] font-bold uppercase tracking-[-0.01em] text-white">{w.en}</strong><span className="text-[#7FE3D0] text-lg">/{w.ipa}/</span></p>
          <button onClick={() => speak(w.en)} aria-label={`${w.en} so‘zini tinglash`} className="w-11 h-11 shrink-0 rounded-full border border-lime/60 text-lime grid place-items-center hover:bg-lime/15"><Icon name="speaker" size={20} /></button>
        </div>
        <p className="text-white text-lg">{w.uz}</p>
        <button onClick={() => speak(w.ex)} className="text-left italic text-[#B7BED0] hover:text-white">{w.ex}<span className="block not-italic text-[15px] mt-0.5">({w.exUz})</span></button>
        <p className="flex flex-wrap gap-2 text-sm"><span className="chip bg-white/10 text-white">📚 {w.level}{w.level >= 'B2' ? ' / IELTS' : ''}</span><span className="chip bg-white/10 text-white">🏷️ {w.pos}</span></p>
      </div>
      <footer className="flex flex-wrap items-center gap-2 px-5 py-4 border-t border-white/10">
        <button onClick={() => speak(w.en)} className="h-10 px-4 rounded-xl border border-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap hover:bg-white/10">Talaffuzni eshitish <Icon name="speaker" size={16} /></button>
        <span className="ml-auto flex items-center">
        <button onClick={() => setDay(day - 1)} aria-label="Oldingi kun so‘zi" className="w-9 h-9 rounded-full grid place-items-center text-white hover:bg-white/10"><Icon name="arrow" size={16} className="rotate-180" /></button>
        <span className="text-[#B7BED0] text-sm font-semibold min-w-[64px] text-center" aria-live="polite">{label}</span>
        <button onClick={() => setDay(day + 1)} disabled={day >= today} aria-label="Keyingi kun so‘zi" className="w-9 h-9 rounded-full grid place-items-center text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"><Icon name="arrow" size={16} /></button>
        </span>
      </footer>
    </article>
  )
}
