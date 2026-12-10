import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, MODE } from '../lib/api.js'
import { DEMO_ACCOUNTS } from '../lib/seed.js'
import { useApp, safeNext } from '../App.jsx'
import { Logo } from '../components/ui.jsx'
import AuroraSky from '../components/AuroraSky.jsx'

function Frame({ children, title, sub, skyRef, state }) {
  return (
    <div className="aurora-page min-h-screen relative overflow-hidden flex flex-col text-white">
      <div className="fixed inset-0"><AuroraSky ref={skyRef} /></div>
      <header className="relative max-w-[1240px] w-full mx-auto px-4 sm:px-6 h-[72px] flex items-center"><Link to="/" className="aurora-logo"><Logo /></Link></header>
      <main className="relative flex-1 grid place-items-center px-4 py-8">
        <div className="aurora-enter w-full max-w-[440px]"><div className={`aurora-card p-7 sm:p-9 flex flex-col gap-5 ${state ? 'is-' + state : ''}`}>
          <div><h1 className="text-3xl font-bold font-display">{title}</h1><p className="text-white/70 mt-1">{sub}</p></div>
          {children}
        </div></div>
      </main>
    </div>
  )
}

const Field = ({ label, onKey, ...p }) => (
  <label className="flex flex-col gap-1.5 text-sm font-semibold text-white/85">{label}
    <input className="aurora-input" required onKeyDown={onKey} {...p} />
  </label>
)

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Hisoblarni admin ochadi — o'z-o'zidan ro'yxatdan o'tish yo'q. Birinchi marta: admin yaratish sahifasi.
export function Login() {
  const { setUser, refresh } = useApp()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const next = safeNext(sp.get('next'))
  const [boot, setBoot] = useState(false)
  const [f, setF] = useState({ login: '', password: '', password2: '', fullName: '' })
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { api.needsBootstrap().then(setBoot).catch(() => {}) }, [])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const sky = useRef(null)
  const [state, setState] = useState('') // '' | 'error' | 'success'

  // Har bir harf osmonga nur yuboradi
  const onKey = (e) => {
    if (e.key.length !== 1 && e.key !== 'Backspace') return
    const r = e.currentTarget.getBoundingClientRect()
    sky.current?.pulse((r.left + Math.min(r.width - 16, 16 + e.currentTarget.value.length * 9)) / window.innerWidth)
    if (state === 'error') { setState(''); sky.current?.reset() }
  }

  async function go(fn) {
    setBusy(true); setErr(''); setState('')
    try {
      const u = await fn()
      setState('success'); sky.current?.flood()
      await wait(reducedMotion() ? 250 : 1300)
      setUser(u); await refresh(); nav(next, { replace: true })
    } catch (e) {
      setErr(e.message); setState('error'); sky.current?.storm()
      setBusy(false)
    }
  }
  function submit(e) {
    e.preventDefault()
    if (boot) {
      if (f.password !== f.password2) { setErr('Parollar mos emas'); setState('error'); sky.current?.storm(); return }
      go(() => api.bootstrapAdmin(f))
    } else go(() => api.signIn(f.login, f.password))
  }

  return (
    <Frame skyRef={sky} state={state} title={boot ? 'Birinchi admin' : 'Kirish'} sub={boot ? 'Platformada hali admin yo‘q. Admin login va parolini o‘rnating — keyin boshqa hisoblarni admin panelidan ochasiz.' : next === '/ielts' || next === '/cefr' ? `${next === '/ielts' ? 'IELTS' : 'CEFR'} bo‘limi faqat login va parol bilan ochiladi. Hisobni admin beradi.` : 'Login va parolingizni kiriting. Hisobni admin beradi.'}>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        {boot && <Field onKey={onKey} label="Ism" value={f.fullName} onChange={set('fullName')} autoComplete="name" />}
        <Field onKey={onKey} label="Login" value={f.login} onChange={set('login')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
        <Field onKey={onKey} label="Parol" type="password" value={f.password} onChange={set('password')} autoComplete={boot ? 'new-password' : 'current-password'} minLength={boot ? 6 : undefined} />
        {boot && <Field onKey={onKey} label="Parolni takrorlang" type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" />}
        {err && <p role="alert" className="aurora-error text-sm rounded-xl px-3 py-2">{err}</p>}
        <button className="aurora-btn h-12" disabled={busy}>{state === 'success' ? 'Xush kelibsiz ✓' : busy ? 'Tekshirilmoqda…' : boot ? 'Adminni yaratish' : 'Kirish'}</button>
      </form>
      {MODE === 'demo' && (
        <div className="border-t border-white/15 pt-5 flex flex-col gap-3">
          <p className="text-sm font-semibold">Demo hisoblar — bir bosishda kirish</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => <button key={a.email} disabled={busy} onClick={() => go(() => api.demoSignIn(a.email))} className="aurora-ghost h-11 text-sm px-3">{a.label}</button>)}
          </div>
        </div>
      )}
      {!boot && <p className="text-sm text-white/65">Hisobingiz yo‘qmi? O‘qituvchingiz yoki maktab administratoriga murojaat qiling. 1–11-sinf darslari esa <Link to="/" className="text-[#7dffcf] font-semibold">login’siz ochiq</Link>.</p>}
    </Frame>
  )
}
