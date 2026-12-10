import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, MODE } from '../lib/api.js'
import { DEMO_ACCOUNTS } from '../lib/seed.js'
import { useApp, safeNext } from '../App.jsx'
import { Logo } from '../components/ui.jsx'

function Frame({ children, title, sub }) {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <header className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 h-[72px] flex items-center"><Link to="/"><Logo /></Link></header>
      <main className="flex-1 grid place-items-center px-4 py-8">
        <div className="w-full max-w-[460px] card p-7 sm:p-9 flex flex-col gap-5">
          <div><h1 className="text-3xl font-bold">{title}</h1><p className="text-muted mt-1">{sub}</p></div>
          {children}
        </div>
      </main>
    </div>
  )
}

const Field = ({ label, ...p }) => <label className="flex flex-col gap-1.5 text-sm font-semibold">{label}<input className="input" required {...p} /></label>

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

  async function go(fn) { setBusy(true); setErr(''); try { const u = await fn(); setUser(u); await refresh(); nav(next, { replace: true }) } catch (e) { setErr(e.message) } finally { setBusy(false) } }
  function submit(e) {
    e.preventDefault()
    if (boot) {
      if (f.password !== f.password2) { setErr('Parollar mos emas'); return }
      go(() => api.bootstrapAdmin(f))
    } else go(() => api.signIn(f.login, f.password))
  }

  return (
    <Frame title={boot ? 'Birinchi admin' : 'Kirish'} sub={boot ? 'Platformada hali admin yo‘q. Admin login va parolini o‘rnating — keyin boshqa hisoblarni admin panelidan ochasiz.' : next === '/ielts' || next === '/cefr' ? `${next === '/ielts' ? 'IELTS' : 'CEFR'} bo‘limi faqat login va parol bilan ochiladi. Hisobni admin beradi.` : 'Login va parolingizni kiriting. Hisobni admin beradi.'}>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        {boot && <Field label="Ism" value={f.fullName} onChange={set('fullName')} autoComplete="name" />}
        <Field label="Login" value={f.login} onChange={set('login')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
        <Field label="Parol" type="password" value={f.password} onChange={set('password')} autoComplete={boot ? 'new-password' : 'current-password'} minLength={boot ? 6 : undefined} />
        {boot && <Field label="Parolni takrorlang" type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" />}
        {err && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
        <button className="btn-dark h-12" disabled={busy}>{boot ? 'Adminni yaratish' : 'Kirish'}</button>
      </form>
      {MODE === 'demo' && (
        <div className="border-t border-line pt-5 flex flex-col gap-3">
          <p className="text-sm font-semibold">Demo hisoblar — bir bosishda kirish</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => <button key={a.email} disabled={busy} onClick={() => go(() => api.demoSignIn(a.email))} className="btn-ghost h-11 text-sm px-3">{a.label}</button>)}
          </div>
        </div>
      )}
      {!boot && <p className="text-sm text-muted">Hisobingiz yo‘qmi? O‘qituvchingiz yoki maktab administratoriga murojaat qiling. 1–11-sinf darslari esa <Link to="/" className="text-indigo font-semibold">login’siz ochiq</Link>.</p>}
    </Frame>
  )
}
