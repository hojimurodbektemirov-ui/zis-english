import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, Logo, ThemeToggle, ZisMark, ItMark } from './ui.jsx'
import zisLogo from '../assets/zis-school.webp'
import NewsBell from './NewsBell.jsx'
import VoiceSettings from './VoiceSettings.jsx'
import { useGameLang, setGameLang } from '../lib/gameLang.js'
import { GAME_TEXT } from '../data/gameText.js'

// Bosh sahifa va o'yinlar (Pick a Number, Spin the Wheel) uch tilda; boshlang'ich til — inglizcha
// `full` — telefonda sarlavhaga sig'magani uchun sahifa tepasidagi keng qator
function LangSwitch({ lang, full, night }) {
  return (
    <div role="group" aria-label="Language" className={night ? `lp-lang ${full ? 'sm:hidden flex p-2' : 'hidden sm:flex shrink-0 rounded-xl p-1'}` : full ? 'sm:hidden flex rounded-2xl bg-white border border-line p-1 mb-4 -mt-3' : 'hidden sm:flex shrink-0 rounded-xl bg-paper p-1'}>
      {[['en', 'English'], ['ru', 'Русский'], ['uz', 'O‘zbekcha']].map(([k, l]) => (
        <button key={k} lang={k} aria-label={l} title={l} aria-pressed={lang === k} onClick={() => setGameLang(k)} className={`${full ? 'h-10 flex-1 rounded-xl text-[15px]' : 'h-9 w-10 rounded-lg text-[13px]'} font-bold ${night ? '' : lang === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{full ? l : k.toUpperCase()}</button>
      ))}
    </div>
  )
}

// Ochiq sahifalar (darslar, IELTS, CEFR) uchun umumiy sarlavha. Login shart emas.
// `night` — bosh sahifa: to'q sarlavha, sahnalar ekranning chetigacha
export default function PublicLayout({ children, wide = false, langs = false, night = false }) {
  const lang = useGameLang()
  const { user } = useApp()
  const L = GAME_TEXT[langs ? lang : 'uz'].nav // qolgan sahifalar hozircha faqat o'zbekcha
  const link = ({ isActive }) => `h-10 px-2 sm:px-3 ${langs ? 'xl:px-2' : ''} shrink-0 rounded-xl grid place-items-center whitespace-nowrap font-semibold text-[14px] sm:text-[15px] ${night ? `lp-nav ${isActive ? 'is-on' : ''}` : isActive ? 'bg-ink text-white' : 'text-muted hover:text-ink hover:bg-paper'}`
  const links = [['/', L.lessons], ['/practice', 'Practice'], ['/pick', 'Pick a Number'], ['/wheel', 'Spin the Wheel'], ['/ielts', 'IELTS'], ['/cefr', 'CEFR'], ['/vocab', 'Vocab']]
    .map(([to, l]) => <NavLink key={to} end={to === '/'} to={to} className={link}>{l}</NavLink>)
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className={`${night ? 'lp-head' : 'bg-white border-line'} border-b sticky top-0 z-30`}>
        <div className={`${night ? 'px-[clamp(16px,4vw,56px)]' : 'max-w-[1240px] px-4 sm:px-6'} ${langs && !night ? 'min-[1800px]:max-w-[1720px]' : ''} mx-auto h-[68px] flex items-center gap-2 sm:gap-4 ${langs ? 'xl:gap-2' : ''}`}>
          <Link to="/" aria-label={L.home} className="shrink-0"><Logo compact /></Link>
          <nav aria-label={L.menu} className="hidden xl:flex items-center gap-1 ml-4">{links}</nav>
          <div className="flex-1" />
          {langs && <LangSwitch lang={lang} night={night} />}
          <NewsBell lang={langs ? lang : 'uz'} />
          <ThemeToggle />
          <VoiceSettings />
          {user
            ? <Link to="/app" className={`${night ? 'btn-lime' : 'btn-dark'} h-10 px-4 shrink-0 whitespace-nowrap`}><Icon name="user" size={18} /><span className="hidden sm:inline">{L.cabinet}</span></Link>
            : <Link to="/login" className={`${night ? 'btn-lime' : 'btn-dark'} h-10 px-3 sm:px-4`}>{L.login}</Link>}
        </div>
      </header>
      {/* Tor ekranda bo'limlar alohida qatorda: sarlavha balandligi o'zgarmaydi (imtihon taymeri unga tayanadi) */}
      <nav aria-label={L.menu} className={`${night ? 'lp-head' : 'bg-white border-line'} xl:hidden [scrollbar-width:none] border-b px-2 sm:px-4 py-1 flex items-center sm:gap-1 overflow-x-auto`}>{links}</nav>
      <main lang={langs ? lang : undefined} className={night ? 'flex-1' : `flex-1 w-full mx-auto px-4 sm:px-6 py-8 ${wide ? 'max-w-[1240px]' : 'max-w-[1040px]'} ${langs ? 'min-[1800px]:max-w-[1720px]' : ''}`}>{langs && <LangSwitch lang={lang} night={night} full />}{children}</main>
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
