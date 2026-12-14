import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { Icon, Logo, ThemeToggle, ZisMark, ItMark } from './ui.jsx'
import zisLogo from '../assets/zis-school.webp'
import VoiceSettings from './VoiceSettings.jsx'

// Ochiq sahifalar (darslar, IELTS, CEFR) uchun umumiy sarlavha. Login shart emas.
export default function PublicLayout({ children, wide = false }) {
  const { user } = useApp()
  const link = ({ isActive }) => `h-10 px-3 rounded-xl grid place-items-center font-semibold text-[15px] ${isActive ? 'bg-ink text-white' : 'text-muted hover:text-ink hover:bg-paper'}`
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="bg-white border-b border-line sticky top-0 z-30">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-[68px] flex items-center gap-2 sm:gap-4">
          <Link to="/" aria-label="Bosh sahifa"><Logo compact /></Link>
          <nav aria-label="Bo‘limlar" className="flex items-center gap-1 ml-1 sm:ml-4">
            <NavLink end to="/" className={(a) => `${link(a)} hidden sm:grid`}>Darslar</NavLink>
            <NavLink to="/practice" className={link}>Practice</NavLink>
            <NavLink to="/ielts" className={link}>IELTS</NavLink>
            <NavLink to="/cefr" className={link}>CEFR</NavLink>
          </nav>
          <div className="flex-1" />
          <ThemeToggle />
          <VoiceSettings />
          {user
            ? <Link to="/app" className="btn-dark h-10 px-4"><Icon name="user" size={18} /><span className="hidden sm:inline">Kabinet</span></Link>
            : <Link to="/login" className="btn-dark h-10 px-3 sm:px-4">Kirish</Link>}
        </div>
      </header>
      <main className={`flex-1 w-full mx-auto px-4 sm:px-6 py-8 ${wide ? 'max-w-[1240px]' : 'max-w-[1040px]'}`}>{children}</main>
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
