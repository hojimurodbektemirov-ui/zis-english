import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Routes, Route, Navigate, NavLink, Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { api, MODE } from './lib/api.js'
import * as E from './lib/engine.js'
import { Icon, Logo, RewardToast, ThemeToggle, UserAvatar } from './components/ui.jsx'
import Landing from './pages/Landing.jsx'
import Grade from './pages/Grade.jsx'
import { UnitPlan } from './pages/Primary.jsx'
import KidGames from './pages/KidGames.jsx'
import Ielts from './pages/Ielts.jsx'
import Cefr from './pages/Cefr.jsx'
import Practice from './pages/Practice.jsx'
import Stories from './pages/Stories.jsx'
import Movies from './pages/Movies.jsx'
import Mistakes from './pages/Mistakes.jsx'
import QuestionTypes from './pages/QuestionTypes.jsx'
import Pick from './pages/Pick.jsx'
import VocabTests from './pages/VocabTests.jsx'
import Spelling from './pages/Spelling.jsx'
import Wheel from './pages/Wheel.jsx'
import PublicLayout from './components/PublicLayout.jsx'
import NewsBell from './components/NewsBell.jsx'
import VoiceSettings from './components/VoiceSettings.jsx'
import { Login } from './pages/Auth.jsx'
import Home from './pages/Home.jsx'
import Learn from './pages/Learn.jsx'
import Lesson from './pages/Lesson.jsx'
import Words from './pages/Words.jsx'
import Duel from './pages/Duel.jsx'
import League from './pages/League.jsx'
import Shop from './pages/Shop.jsx'
import Exam from './pages/Exam.jsx'
import Profile from './pages/Profile.jsx'
import Teacher from './pages/Teacher.jsx'
import Parent from './pages/Parent.jsx'
import Admin from './pages/Admin.jsx'
import Stats from './pages/Stats.jsx'
import AdminTeachers from './pages/AdminTeachers.jsx'
import Leaderboard from './pages/Leaderboard.jsx'

function awardError(e) {
  const m = String(e?.message || e || '')
  if (/faqat o.quvchilar/i.test(m)) return 'Dars tugadi. Ustoz va adminlarga XP yozilishi uchun server yangilanishi (0008 SQL) kerak.'
  if (/fetch|network|Failed/i.test(m)) return 'Dars tugadi, lekin internet uzilgani uchun XP yozilmadi.'
  return 'Dars tugadi, lekin XP yozilmadi: ' + m
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export default function App() {
  const [user, setUser] = useState(undefined)
  const [daily, setDaily] = useState(null)
  const [toast, setToast] = useState(null)

  const refresh = useCallback(async () => {
    const u = await api.session().catch(() => null)
    setUser(u)
    if (u && E.EARNS_XP(u.role)) setDaily(await api.daily())
    return u
  }, [])
  useEffect(() => { refresh().then((u) => { if (u) api.trackVisit('visit') }) }, [refresh])
  // Sahifaga qaytganda ham yoziladi (server 30 daqiqada bir martadan ko'p yozmaydi)
  useEffect(() => {
    if (!user) return
    const on = () => { if (document.visibilityState === 'visible') api.trackVisit('visit') }
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [user?.id])

  // Faoliyat yakunlanganda: serverga yuborish, profil va mukofotni yangilash
  // Xato bo'lsa ham (tarmoq, server yangilanmagan) dars/o'yin yakunlanadi — natija sababi bilan qaytadi
  const award = useCallback(async (input) => {
    let r
    try { r = await api.award(input) } catch (e) { r = { ok: false, reason: awardError(e) } }
    if (r.profile) setUser(r.profile)
    try { setDaily(await api.daily()) } catch (e) {}
    setToast(r)
    return r
  }, [])

  const value = { user, setUser, refresh, daily, setDaily, award, toast: setToast }
  if (user === undefined) return <div className="min-h-screen grid place-items-center text-muted">Yuklanmoqda…</div>

  return (
    <Ctx.Provider value={value}>
      <Routes>
        {/* Ochiq: 1–11-sinf darslari — login shart emas */}
        <Route path="/" element={<Landing />} />
        <Route path="/class/:grade" element={<PublicLayout><Grade /></PublicLayout>} />
        <Route path="/class/:grade/lesson/:kind/:id" element={<PublicLayout><Lesson /></PublicLayout>} />
        <Route path="/class/:grade/games/:id" element={<PublicLayout><KidGames /></PublicLayout>} />
        <Route path="/class/:grade/plan" element={<Navigate to=".." relative="path" replace />} />
        <Route path="/class/:grade/unit/:id" element={<PublicLayout wide><UnitPlan /></PublicLayout>} />
        {/* Yopiq: IELTS va CEFR — login va parol bilan */}
        <Route path="/ielts" element={<RequireLogin><PublicLayout wide><Ielts /></PublicLayout></RequireLogin>} />
        <Route path="/cefr" element={<RequireLogin><PublicLayout wide><Cefr /></PublicLayout></RequireLogin>} />
        {/* Ochiq: Practice — ko'nikmalar mashqlari (natija va XP — hisobga kirganlarga) */}
        <Route path="/practice/types" element={<PublicLayout wide><QuestionTypes /></PublicLayout>} />
        <Route path="/practice/types/:type" element={<PublicLayout wide><QuestionTypes /></PublicLayout>} />
        <Route path="/practice/types/:type/:pid" element={<PublicLayout wide><QuestionTypes /></PublicLayout>} />
        <Route path="/practice/mistakes" element={<PublicLayout wide><Mistakes /></PublicLayout>} />
        <Route path="/practice/movies" element={<PublicLayout wide><Movies /></PublicLayout>} />
        <Route path="/practice/movies/:id" element={<PublicLayout wide><Movies /></PublicLayout>} />
        <Route path="/practice/stories" element={<PublicLayout wide langs><Stories /></PublicLayout>} />
        <Route path="/practice/stories/:id" element={<PublicLayout wide langs><Stories /></PublicLayout>} />
        <Route path="/practice" element={<PublicLayout wide><Practice /></PublicLayout>} />
        <Route path="/practice/:section" element={<PublicLayout wide><Practice /></PublicLayout>} />
        <Route path="/practice/:section/:id" element={<PublicLayout wide><Practice /></PublicLayout>} />
        {/* Ochiq: Raqam tanla — o'qituvchi o'z savollarini raqamlar ortiga yashiradi */}
        <Route path="/stories/*" element={<Navigate to="/practice/stories" replace />} />
        <Route path="/vocab" element={<PublicLayout wide langs><VocabTests /></PublicLayout>} />
        <Route path="/vocab/:id" element={<PublicLayout wide langs><VocabTests /></PublicLayout>} />
        {/* Ochiq: Spelling — 1–4-sinflar uchun so'zni harflab yozish */}
        <Route path="/spelling" element={<PublicLayout wide><Spelling /></PublicLayout>} />
        <Route path="/spelling/:id" element={<PublicLayout wide><Spelling /></PublicLayout>} />
        <Route path="/spelling/:id/:mode" element={<PublicLayout wide><Spelling /></PublicLayout>} />
        <Route path="/pick" element={<PublicLayout wide langs><Pick /></PublicLayout>} />
        {/* Ochiq: G'ildirak — ro'yxatdan tasodifiy ism tanlash */}
        <Route path="/wheel" element={<PublicLayout wide langs><Wheel /></PublicLayout>} />
        <Route path="/login" element={user ? <AfterLogin /> : <Login />} />
        <Route path="/register" element={<Navigate to="/login" />} />
        <Route path="/app/*" element={user ? <Shell /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <RewardToast result={toast} onClose={() => setToast(null)} />
    </Ctx.Provider>
  )
}

// Login qilinmagan bo'lsa — kirish sahifasiga, kirgandan keyin shu sahifaga qaytadi
function RequireLogin({ children }) {
  const { user } = useApp()
  const loc = useLocation()
  return user ? children : <Navigate to={'/login?next=' + encodeURIComponent(loc.pathname)} replace />
}
// Faqat sayt ichidagi yo'lga qaytarish (ochiq redirect'ga yo'l qo'ymaslik)
export const safeNext = (n) => (n && /^\/(?!\/)[\w\-/]*$/.test(n) ? n : '/app')
function AfterLogin() { const [sp] = useSearchParams(); return <Navigate to={safeNext(sp.get('next'))} replace /> }

const NAV = {
  student: [['', 'home', 'Bosh sahifa'], ['learn', 'book', 'Darslar'], ['words', 'cards', 'Lug‘at'], ['duel', 'swords', 'Duel'], ['league', 'trophy', 'Liga'], ['rating', 'star', 'Reyting'], ['shop', 'bag', 'Do‘kon'], ['exam', 'pen', 'Imtihon']],
  teacher: [['', 'chart', 'Sinflarim'], ['learn', 'book', 'Darslar'], ['words', 'cards', 'Lug‘at'], ['duel', 'swords', 'Duel'], ['league', 'trophy', 'Liga'], ['rating', 'star', 'Reyting'], ['exam', 'pen', 'Imtihon'], ['shop', 'bag', 'Do‘kon']],
  parent: [['', 'users', 'Farzandim'], ['profile', 'user', 'Profil']],
  admin: [['', 'shield', 'Boshqaruv'], ['stats', 'pulse', 'Statistika'], ['teachers', 'users', 'Ustozlar'], ['teacher', 'chart', 'Sinflar'], ['learn', 'book', 'Darslar'], ['words', 'cards', 'Lug‘at'], ['duel', 'swords', 'Duel'], ['league', 'trophy', 'Liga'], ['rating', 'star', 'Reyting'], ['exam', 'pen', 'Imtihon'], ['shop', 'bag', 'Do‘kon']],
}

// Ustoz menyusidagi belgilar ranglari: [fon, belgi]
const TP_ICON = { '': ['#0B4D3C', '#fff'], learn: ['#1D4ED8', '#fff'], words: ['#FFC93C', '#2A1A00'], duel: ['#FF7A5C', '#2B0B02'], league: ['#5B2BE0', '#fff'], rating: ['#FFC93C', '#2A1A00'], exam: ['#1D4ED8', '#fff'], shop: ['#FF7A5C', '#2B0B02'], profile: ['#5B2BE0', '#fff'] }

function Shell() {
  const { user, setUser } = useApp()
  const nav = useNavigate()
  const band = user.role === 'student' ? E.bandOf(user.grade) : null
  const items = (NAV[user.role] || []).filter(([k]) => !(k === 'exam' && band && band !== 'exam') && !(k === 'duel' && band === 'kids'))
  const kid = band === 'kids'
  const staff = user.role === 'teacher'
  const navIcon = (k, icon) => staff ? <i style={{ background: TP_ICON[k][0], color: TP_ICON[k][1] }}><Icon name={icon} /></i> : <Icon name={icon} />
  const lp = E.levelProgress(user.xp || 0)
  const tier = E.TIERS[(user.leagueTier || 1) - 1]

  async function logout() { await api.signOut(); setUser(null); nav('/') }

  return (
    <div className={`min-h-screen ${kid ? 'bg-[#FFF7E8]' : 'bg-paper'}`}>
      <header className={`${staff ? 'tp-head' : 'bg-white'} border-b ${kid ? 'border-[#F3E6CC] border-b-[3px]' : 'border-line'} sticky top-0 z-30`}>
        <div className="max-w-[1240px] min-[1800px]:max-w-[1720px] mx-auto px-3 sm:px-6 h-[68px] flex items-center gap-1 min-[360px]:gap-2 sm:gap-4">
          {/* Kichik telefonda tugmalar sig'ishi uchun logo yashirinadi: bosh sahifa menyuda ham bor */}
          <Link to="/app" aria-label="Bosh sahifa" className={`shrink-0 ${E.EARNS_XP(user.role) ? 'hidden min-[400px]:block' : ''}`}><Logo kid={kid} compact /></Link>
          {MODE === 'demo' && <span className="chip bg-amber-100 text-amber-900 hidden xl:inline-flex">Demo rejim</span>}
          <nav aria-label="Ochiq bo‘limlar" className="hidden lg:flex items-center gap-1 min-w-0 overflow-x-auto [scrollbar-width:none]">
            {[['/', 'Darslar 1–11'], ['/practice', 'Practice'], ['/pick', 'Pick a Number'], ['/wheel', 'Spin the Wheel'], ['/ielts', 'IELTS'], ['/cefr', 'CEFR'], ['/vocab', 'Vocab']].map(([to, l]) => <Link key={to} to={to} className="h-10 px-3 shrink-0 whitespace-nowrap rounded-xl grid place-items-center font-semibold text-[15px] text-muted hover:text-ink hover:bg-paper">{l}</Link>)}
          </nav>
          <div className="flex-1" />
          <NewsBell />
          <ThemeToggle />
          <VoiceSettings />
          {E.EARNS_XP(user.role) && (
            <div className="flex items-center gap-1 min-[360px]:gap-2">
              <Link to="/app" className="chip bg-orange-50 text-flame h-10 px-2 sm:px-3 text-[15px]" title="Kunlik zanjir"><Icon name="flame" size={18} />{user.streakCount}</Link>
              <Link to="/app/shop" className="chip bg-amber-50 text-amber-800 h-10 px-2 sm:px-3 text-[15px]" title="Tangalar"><Icon name="coin" size={18} />{user.coins}</Link>
              <Link to="/app/league" className="chip h-10 px-3 text-[15px] hidden sm:inline-flex" style={{ background: tier.color + '22', color: '#0B1020' }} title="Liga"><Icon name="trophy" size={18} />{tier.name}</Link>
              <Link to="/app/profile" className="hidden lg:flex items-center gap-2 h-10 pl-1 pr-3 rounded-full bg-indigo-soft" title={`Daraja ${lp.level}`}>
                <UserAvatar u={user} size={32} />
                <span className="text-sm font-bold text-indigo">{lp.level}</span>
                <span className="w-16"><span className="block h-1.5 rounded-full bg-white overflow-hidden"><span className="block h-full bg-indigo" style={{ width: lp.pct + '%' }} /></span></span>
              </Link>
            </div>
          )}
          <button onClick={logout} className="w-10 h-10 shrink-0 rounded-full grid place-items-center hover:bg-paper" aria-label="Chiqish"><Icon name="logout" /></button>
        </div>
      </header>

      <div className="max-w-[1240px] min-[1800px]:max-w-[1720px] mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        <nav aria-label="Asosiy menyu" className="lg:w-[220px] shrink-0">
          <ul className="flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-[92px] pb-1">
            {items.map(([k, icon, label]) => (
              <li key={k} className="shrink-0">
                <NavLink end to={'/app' + (k ? '/' + k : '')} className={({ isActive }) => staff ? 'tp-nav' + (isActive ? ' active' : '') : `flex items-center gap-3 h-12 px-4 rounded-2xl font-semibold text-[15px] transition ${isActive ? 'bg-ink text-white' : 'text-muted hover:bg-white hover:text-ink'} ${kid ? 'font-kid text-base' : ''}`}>
                  {navIcon(k, icon)}{label}
                </NavLink>
              </li>
            ))}
            {E.EARNS_XP(user.role) && <li className="shrink-0"><NavLink to="/app/profile" className={({ isActive }) => staff ? 'tp-nav' + (isActive ? ' active' : '') : `flex items-center gap-3 h-12 px-4 rounded-2xl font-semibold text-[15px] ${isActive ? 'bg-ink text-white' : 'text-muted hover:bg-white hover:text-ink'}`}>{navIcon('profile', 'user')}Profil</NavLink></li>}
          </ul>
        </nav>
        <main className="flex-1 min-w-0">
          <Routes>
            <Route index element={user.role === 'teacher' ? <Teacher /> : user.role === 'parent' ? <Parent /> : user.role === 'admin' ? <Admin /> : <Home />} />
            <Route path="learn" element={<Learn />} />
            <Route path="lesson/:kind/:id" element={<Lesson />} />
            <Route path="games/:id" element={<KidGames />} />
            <Route path="words" element={<Words />} />
            <Route path="duel" element={<Duel />} />
            <Route path="league" element={<League />} />
            <Route path="rating" element={<Leaderboard />} />
            <Route path="shop" element={<Shop />} />
            <Route path="exam" element={<Exam />} />
            <Route path="profile" element={<Profile />} />
            <Route path="teacher" element={<Teacher />} />
            {user.role === 'admin' && <Route path="stats" element={<Stats />} />}
            {user.role === 'admin' && <Route path="teachers" element={<AdminTeachers />} />}
            <Route path="*" element={<Navigate to="/app" />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
