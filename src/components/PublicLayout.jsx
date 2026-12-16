import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, Logo, ThemeToggle, ZisMark, ItMark } from './ui.jsx'
import zisLogo from '../assets/zis-school.webp'
import VoiceSettings from './VoiceSettings.jsx'
import { useGameLang, setGameLang } from '../lib/gameLang.js'

// O'yin sahifalari (Pick a Number, Spin the Wheel) uch tilda; boshlang'ich til — inglizcha
// `full` — telefonda sarlavhaga sig'magani uchun sahifa tepasidagi keng qator
function LangSwitch({ lang, full }) {
  return (
    <div role="group" aria-label="Language" className={full ? 'sm:hidden flex rounded-2xl bg-white border border-line p-1 mb-4 -mt-3' : 'hidden sm:flex shrink-0 rounded-xl bg-paper p-1'}>
      {[['en', 'English'], ['ru', 'Русский'], ['uz', 'O‘zbekcha']].map(([k, l]) => (
        <button key={k} lang={k} aria-label={l} title={l} aria-pressed={lang === k} onClick={() => setGameLang(k)} className={`${full ? 'h-10 flex-1 rounded-xl text-[15px]' : 'h-9 w-10 rounded-lg text-[13px]'} font-bold ${lang === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{full ? l : k.toUpperCase()}</button>
      ))}
    </div>
  )
}

// Ochiq sahifalar (darslar, IELTS, CEFR) uchun umumiy sarlavha. Login shart emas.
export default function PublicLayout({ children, wide = false, langs = false }) {
  const lang = useGameLang()
  const { user } = useApp()
  const link = ({ isActive }) => `h-10 px-2 sm:px-3 shrink-0 rounded-xl grid place-items-center whitespace-nowrap font-semibold text-[14px] sm:text-[15px] ${isActive ? 'bg-ink text-white' : 'text-muted hover:text-ink hover:bg-paper'}`
  const links = [['/', 'Darslar'], ['/practice', 'Practice'], ['/pick', 'Pick a Number'], ['/wheel', 'Spin the Wheel'], ['/ielts', 'IELTS'], ['/cefr', 'CEFR']]
    .map(([to, l]) => <NavLink key={to} end={to === '/'} to={to} className={link}>{l}</NavLink>)
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="bg-white border-b border-line sticky top-0 z-30">
        <div className={`max-w-[1240px] ${langs ? 'min-[1800px]:max-w-[1720px]' : ''} mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-2 sm:gap-4`}>
          <Link to="/" aria-label="Bosh sahifa" className="shrink-0"><Logo compact /></Link>
          <nav aria-label="Bo‘limlar" className="hidden xl:flex items-center gap-1 ml-4">{links}</nav>
          <div className="flex-1" />
          {langs && <LangSwitch lang={lang} />}
          <ThemeToggle />
          <VoiceSettings />
          {user
            ? <Link to="/app" className="btn-dark h-10 px-4"><Icon name="user" size={18} /><span className="hidden sm:inline">Kabinet</span></Link>
            : <Link to="/login" className="btn-dark h-10 px-3 sm:px-4">Kirish</Link>}
        </div>
      </header>
      {/* Tor ekranda bo'limlar alohida qatorda: sarlavha balandligi o'zgarmaydi (imtihon taymeri unga tayanadi) */}
      <nav aria-label="Bo‘limlar" className="xl:hidden [scrollbar-width:none] bg-white border-b border-line px-2 sm:px-4 py-1 flex items-center sm:gap-1 overflow-x-auto">{links}</nav>
      <main lang={langs ? lang : undefined} className={`flex-1 w-full mx-auto px-4 sm:px-6 py-8 ${wide ? 'max-w-[1240px]' : 'max-w-[1040px]'} ${langs ? 'min-[1800px]:max-w-[1720px]' : ''}`}>{langs && <LangSwitch lang={lang} full />}{children}</main>
      <footer className="border-t border-line bg-white">
        <div className="max-w-[1240px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 text-sm text-muted">
          <div className="flex flex-wrap items-center gap-4">
            {/* Maktabning rasmiy logotipi o'z to'q yashil fonida — har uchala rejimda bir xil ko'rinadi */}
            <a href="https://zafar-school.uz/" target="_blank" rel="noopener" title="Zafar International School — rasmiy sayt" className="rounded-xl hover:opacity-90 focus-visible:outline-2">
              <img src={zisLogo} alt="Zafar International School — rasmiy sayt" width="720" height="166" className="h-12 w-auto rounded-xl" />
            </a>
            <span className="flex items-center gap-2"><ZisMark className="w-8 h-8" /><span className="font-display font-bold text-ink text-base">ZIS English</span></span>
            <span>© {new Date().getFullYear()} ZIS English. All rights reserved.</span>
          </div>
          <a href="https://prostudent.uz/" target="_blank" rel="noopener" title="ZIS IT Department — prostudent.uz" className="flex items-center gap-2.5 rounded-xl hover:opacity-90">
            <ItMark className="w-9 h-9 shrink-0" />
            <span className="leading-tight"><small className="block text-[12px]">Developed by</small><b className="text-ink">ZIS IT Department</b></span>
          </a>
        </div>
      </footer>
    </div>
  )
}

// Sinf ranglari: 1–4 Kids, 5–7 o'rta, 8–11 imtihon bosqichi
export const GRADE_STYLE = (g) => (g <= 4
  ? { bg: 'bg-[#FFF3CC]', num: 'text-ink', band: 'Kids · o‘yin orqali' }
  : g <= 7 ? { bg: 'bg-indigo-soft', num: 'text-indigo', band: 'Darslik + grammatika' }
    : { bg: 'bg-ink text-white', num: 'text-lime', band: 'Imtihonga tayyorgarlik' })
