import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Icon } from '../components/ui.jsx'
import { QuizBlock } from '../components/ExamKit.jsx'
import { LookupProvider, LookupText } from '../components/WordLookup.jsx'
import { QTYPES, passagesOf, typeCounts } from '../lib/questionTypes.js'

// Savol turi bo'yicha mashq: /practice/types → turlar, /types/:type → matnlar, /types/:type/:pid → matn + shu turdagi savollar
export default function QuestionTypes() {
  const { type, pid } = useParams()
  const t = QTYPES.find((x) => x.id === type)
  if (type && !t) return <Navigate to="/practice/types" replace />
  if (t && pid) {
    const list = passagesOf(t.id), i = list.findIndex((p) => p.id === pid)
    return i < 0 ? <Navigate to={'/practice/types/' + t.id} replace /> : <Passage key={pid} t={t} p={list[i]} next={list[i + 1]} n={i + 1} of={list.length} />
  }
  if (t) return <TypePage t={t} />
  const counts = typeCounts()
  return (
    <div className="flex flex-col gap-8">
      <Link to="/practice" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha bo‘limlar</Link>
      <div>
        <h1 className="font-display text-4xl font-bold">Savol turi bo‘yicha</h1>
        <p className="text-muted text-lg mt-2">Bitta savol turini tanlang va faqat shu turni ishlang — har savol o‘z matni bilan. Zaif joyingizni shu yo‘l bilan tez tuzatasiz.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QTYPES.filter((x) => counts[x.id].questions).map((x) => (
          <Link key={x.id} to={'/practice/types/' + x.id} className="card p-6 flex flex-col gap-3 hover:border-ink transition">
            <span className="text-3xl" aria-hidden="true">{x.emoji}</span>
            <h2 className="text-xl font-bold">{x.name}</h2>
            <p className="text-muted text-[15px] leading-relaxed flex-1">{x.what}</p>
            <p className="text-sm font-semibold">{counts[x.id].questions} ta savol · {counts[x.id].passages} ta matn</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Tips({ t }) {
  return (
    <section className="card p-5 flex flex-col gap-2" aria-label="Maslahatlar">
      <h2 className="font-bold">Qanday ishlash kerak</h2>
      <ul className="list-disc pl-5 flex flex-col gap-1 text-[15px]">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
  )
}

function TypePage({ t }) {
  const list = passagesOf(t.id)
  return (
    <div className="flex flex-col gap-6">
      <Link to="/practice/types" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha turlar</Link>
      <div>
        <h1 className="font-display text-3xl font-bold">{t.emoji} {t.name}</h1>
        <p className="text-muted text-lg mt-2">{t.what}</p>
      </div>
      <Tips t={t} />
      <ol className="grid gap-3 sm:grid-cols-2">
        {list.map((p, i) => (
          <li key={p.id}>
            <Link to={`/practice/types/${t.id}/${p.id}`} className="card p-4 flex items-center gap-3 hover:border-ink transition h-full">
              <span className="font-display text-2xl font-bold text-muted w-8">{i + 1}</span>
              <span className="flex-1"><b className="block">{p.title}</b><small className="text-muted">{p.source}</small></span>
              <span className="chip bg-paper">{p.questions.length} ta</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Passage({ t, p, next, n, of }) {
  const [done, setDone] = useState(false)
  return (
    <LookupProvider>
      <div className="flex flex-col gap-6">
        <Link to={'/practice/types/' + t.id} className="btn-ghost h-10 self-start"><Icon name="back" />{t.name}</Link>
        <p className="text-muted font-semibold">{n} / {of} · {p.source}</p>
        <div className="grid gap-6 lg:grid-cols-2 items-start">
          <article className="card p-6 lg:sticky lg:top-24 lg:max-h-[80vh] lg:overflow-auto">
            <h1 className="text-2xl font-bold mb-4">{p.title}</h1>
            {p.paragraphs.map(([k, x], j) => <p key={j} className="leading-relaxed mb-4 text-[16px]">{k && <strong className="mr-2 text-teal">{k}</strong>}<LookupText text={x} /></p>)}
          </article>
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold">{t.name}</h2>
            <QuizBlock questions={p.questions} passage={p.paragraphs} onDone={() => setDone(true)} />
            {done && (next
              ? <Link className="btn-lime self-start" to={`/practice/types/${t.id}/${next.id}`}>Keyingi matn<Icon name="arrow" /></Link>
              : <p className="text-muted">Bu turdagi barcha matnlarni ishladingiz. Xatolaringiz “Xatolar daftari”da.</p>)}
          </div>
        </div>
      </div>
    </LookupProvider>
  )
}
