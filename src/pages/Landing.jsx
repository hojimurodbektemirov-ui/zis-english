import { Link } from 'react-router-dom'
import { Icon, Logo } from '../components/ui.jsx'

const BANDS = [
  { g: '1–4', t: 'Kids — o‘ynab o‘rganish', d: 'Qahramon Koko, rasmli va ovozli mini-o‘yinlar, stikerlar. Minimal matn — maksimal zavq.', bg: 'bg-[#FFF3CC]', num: 'text-ink' },
  { g: '5–7', t: 'Darslik + musobaqa', d: 'Guess What! va Prepare! unitlari, lug‘at kartochkalari, 1v1 duel, haftalik ligalar va virtual do‘kon.', bg: 'bg-indigo-soft', num: 'text-indigo' },
  { g: '8–11', t: 'Imtihon bosqichi', d: 'Multilevel va IELTS mock testlari, AI insho va talaffuz tekshiruvi, ball prognozi, Smart Review.', bg: 'bg-ink text-white', num: 'text-lime' },
]
const HABITS = [
  ['flame', 'Kunlik zanjir', 'Har kuni 20 XP — zanjir o‘sadi. Freeze bilan bir kunni saqlab qolish mumkin.'],
  ['clock', '5–7 daqiqalik darslar', 'Katta mavzular kichik bloklarga bo‘lingan: “bitta dars qilib qo‘yay”.'],
  ['target', 'Kunlik kvestlar', 'Har kuni 3 ta aniq vazifa. Bajarilsa — bonus sandiq: +40 XP, +20 tanga.'],
  ['bolt', 'Tezkor natija', 'Javobdan keyin darhol to‘g‘ri/noto‘g‘ri va qisqa tushuntirish.'],
  ['trophy', '5 ta liga', 'Bronzadan Olmosgacha. Har dushanba yangilanadi, 30 kishilik guruhlar.'],
  ['chart', 'Haftalik hisobot', 'O‘quvchi va ota-onaga qisqa xulosa: nechta so‘z, reytingdagi o‘rni.'],
]

export default function Landing() {
  return (
    <div className="bg-paper">
      <header className="bg-white border-b border-line">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-[72px] flex items-center gap-4">
          <Logo />
          <div className="flex-1" />
          <Link to="/login" className="btn-dark h-11">Kirish</Link>
        </div>
      </header>

      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-16">
        <section className="relative overflow-hidden bg-ink text-white rounded-[32px] p-8 sm:p-14 flex flex-wrap gap-10 items-end">
          <div className="absolute -right-24 -top-32 w-[460px] h-[460px] rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute right-10 -top-10 w-[280px] h-[280px] rounded-full border border-lime/30" aria-hidden="true" />
          <div className="relative flex-[999_1_520px] min-w-0">
            <p className="chip bg-lime/15 text-lime mb-5">1–11-sinf · Ingliz tili platformasi</p>
            <h1 className="text-[44px] sm:text-[64px] leading-[1.02] font-bold tracking-[-0.035em]">Maktab darsidan<br />IELTS gacha —<br /><span className="text-lime">o‘ynab, har kuni.</span></h1>
            <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-[#B7BED0]">Yoshga mos uch dunyo, haftalik ligalar, duel va AI tekshiruv. O‘qituvchi va ota-ona har bir qadamni ko‘rib turadi.</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/login" className="btn-lime h-14 px-7 text-base">Kirish <Icon name="arrow" /></Link>
            </div>
          </div>
          <div className="relative flex-[1_1_300px] min-w-0 grid grid-cols-2 gap-3">
            {[['+24 XP', 'mukammal javob', 'text-lime'], ['7 kun', 'zanjir: +30 tanga', 'text-orange-300'], ['Oltin', 'liga: Top-6 o‘tadi', 'text-amber-300'], ['6.5', 'IELTS prognoz', 'text-white']].map(([a, b, c]) => (
              <div key={a} className="bg-white/[.06] border border-white/10 rounded-2xl p-5"><div className={`font-display text-3xl font-bold ${c}`}>{a}</div><div className="text-sm text-[#B7BED0] mt-1">{b}</div></div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div><p className="eyebrow mb-1">Yoshga mos</p><h2 className="text-4xl font-bold">Uch dunyo — bitta platforma</h2></div>
            <p className="max-w-sm text-muted">Har bir yosh o‘z interfeysi, o‘z mukofotlari va o‘z ligasi bilan.</p>
          </div>
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
            {BANDS.map((b) => (
              <div key={b.g} className={`${b.bg} rounded-[28px] p-8 min-h-[300px] flex flex-col gap-3`}>
                <span className={`font-display text-[88px] leading-[.9] font-bold tracking-[-0.05em] ${b.num}`}>{b.g}</span>
                <div className="flex-1" />
                <h3 className="text-2xl font-bold">{b.t}</h3>
                <p className="opacity-80 leading-relaxed">{b.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div><p className="eyebrow mb-1">Odat tizimi</p><h2 className="text-4xl font-bold">O‘quvchi nega o‘zi qaytib keladi</h2></div>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
            {HABITS.map(([i, t, d]) => (
              <div key={t} className="card p-6 flex flex-col gap-3">
                <span className="w-12 h-12 rounded-2xl bg-paper grid place-items-center"><Icon name={i} size={24} /></span>
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="text-muted leading-relaxed text-[15px]">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-8 sm:p-10 flex flex-wrap gap-8 items-center">
          <div className="flex-[999_1_380px] min-w-0">
            <h2 className="text-3xl font-bold">O‘qituvchi va ota-ona uchun nazorat</h2>
            <p className="mt-3 text-muted leading-relaxed max-w-xl">Sinf bo‘yicha o‘zlashtirish xaritasi, kuchsiz mavzularni avtomatik aniqlash, bir bosishda maqsadli uy vazifasi. Ota-onaga haftalik hisobot.</p>
          </div>
          <Link to="/login" className="btn-dark h-14 px-7">O‘qituvchi sifatida kirish</Link>
        </section>
      </main>
      <footer className="border-t border-line bg-white"><div className="max-w-[1240px] mx-auto px-6 py-6 flex flex-wrap justify-between gap-3 text-sm text-muted"><span>© ZIS English</span><span>Kids · 5–7 · Imtihon · Nazorat</span></div></footer>
    </div>
  )
}
