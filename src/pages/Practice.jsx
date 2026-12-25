import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { Icon, Bar, tone, tint } from '../components/ui.jsx'
import ParticleGlyph from '../components/ParticleGlyph.jsx'
import { History } from '../components/ExamKit.jsx'
import { ListeningPlayer, ListeningTest, Dictation, Shadowing, RulePlayer, ReadingPlayer, PictureVocab, SpeakingPlayer, WritingPlayer, articleLines } from '../components/PracticeKit.jsx'
import { useApp } from '../App.jsx'
import { api } from '../lib/api.js'
import { EARNS_XP } from '../lib/engine.js'
import { readProgress, saveProgress, bestFromRefs } from '../lib/practice.js'
import { LEVEL_COLOR } from '../data/practice/helpers.js'
import { mistakes } from '../lib/mistakes.js'
import { LISTENING_EX, BUSINESS_EX } from '../data/practice/listening.js'
import { DICTATION_TOPICS, DICTATION_LEVELS } from '../data/practice/dictation.js'
import { ARTICLES, CONVERSATIONS } from '../data/practice/listenSpeak.js'
import { READING_EX } from '../data/practice/reading.js'
import { GRAMMAR, TENSES } from '../data/practice/grammar.js'
import { PICTURE_TOPICS, VOCAB_EX, WORD_SKILLS } from '../data/practice/words.js'
import { SPEAKING_TASKS, WRITING_TASKS } from '../data/practice/productive.js'

// Practice — ko'nikmalar bo'yicha mashqlar markazi (ochiq; natija va XP — hisobga kirganlarga)

const CEFR = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])

// Bo'limlar: items → [{ id, group, emoji, title, sub, ... }]; kind — qaysi o'ynatgich
export const SECTIONS = [
  {
    id: 'listening', kind: 'listening', emoji: '🎧', title: 'Listening', uz: 'Tinglab tushunish', color: '#0F766E', soft: '#E6F6F3',
    desc: 'Beginner’dan B2 gacha dialog va monologlar: test, true/false va bo‘sh joyni to‘ldirish. Matni bilan.',
    items: () => LISTENING_EX.map((x) => ({ ...x, group: x.level, sub: x.skill })),
  },
  {
    id: 'tests', kind: 'test', emoji: '📝', title: 'Listening Tests', uz: 'Daraja testlari', color: '#4338CA', soft: '#EEF0FF',
    desc: 'Har daraja uchun bir nechta qismdan iborat test. Audio 2 martadan, matn oxirida ochiladi.',
    items: () => ['Beginner', 'A1', 'A2', 'B1', 'B2'].map((lv) => {
      const parts = LISTENING_EX.filter((x) => x.level === lv)
      return { id: 'test-' + lv, group: 'Testlar', level: lv, emoji: '🎯', title: `Listening Test ${lv}`, sub: `${parts.length} qism · ${parts.reduce((s, p) => s + p.questions.length, 0)} savol`, parts }
    }),
  },
  {
    id: 'dictation', kind: 'dictation', emoji: '✍️', title: 'Dictation', uz: 'Diktant', color: '#C2410C', soft: '#FFF1EC',
    desc: '8 mavzu, 4 daraja. Gapni tinglang, yozing — har bir so‘z tekshiriladi. Sekin tezlikda ham eshitish mumkin.',
    items: () => DICTATION_TOPICS.flatMap((t) => t.levels.map((lines, k) => ({ id: `dict-${t.id}-${k + 1}`, group: DICTATION_LEVELS[k], emoji: t.emoji, title: t.title, sub: `${lines.length} ta gap`, lines }))),
  },
  {
    id: 'listen-speak', kind: 'shadow', emoji: '🗣️', title: 'Listen & Speak', uz: 'Tinglab, takrorlash', color: '#BE185D', soft: '#FDEBF3',
    desc: '1–4-darajali qisqa maqolalar va kundalik suhbatlar. Tinglang, takrorlang — talaffuzingiz baholanadi.',
    items: () => [
      ...ARTICLES.map((a) => ({ ...a, group: a.level, sub: 'Maqola' })),
      ...CONVERSATIONS.map((c) => ({ ...c, group: 'Conversations', sub: 'Suhbat · rolni tanlang' })),
    ],
  },
  {
    id: 'reading', kind: 'reading', emoji: '📖', title: 'Reading', uz: 'O‘qib tushunish', color: '#0369A1', soft: '#E6F2FB',
    desc: 'Beginner’dan B2 gacha 15 ta matn: e’lon, xat, maqola, ilmiy-ommabop matn. Matnni tinglash ham mumkin.',
    items: () => READING_EX.map((x) => ({ ...x, group: x.level, sub: `${x.text.join(' ').split(/\s+/).length} so‘z · ${x.questions.length} savol` })),
  },
  {
    id: 'grammar', kind: 'rule', emoji: '🧩', title: 'Grammar', uz: 'Grammatika', color: '#7C3AED', soft: '#F3EEFF',
    desc: 'A1–B2 mavzulari: qoida o‘zbekcha, misollar ovozli, 8 savollik mashq. Alohida “Verbs & Tenses” to‘plami.',
    items: () => [...GRAMMAR, ...TENSES].map((x) => ({ ...x, group: x.level, sub: `${x.questions.length} savol` })),
  },
  {
    id: 'vocabulary', kind: 'vocab', emoji: '🖼️', title: 'Vocabulary', uz: 'Lug‘at', color: '#15803D', soft: '#EAF8EF',
    desc: '12 ta rasmli mavzu (so‘zni bosing — eshiting) va A1–B2 lug‘at mashqlari.',
    items: () => [
      ...PICTURE_TOPICS.map((x) => ({ ...x, group: 'Rasmli mavzular', sub: `${x.words.length} so‘z · kartochka + test` })),
      ...VOCAB_EX.map((x) => ({ ...x, group: x.level, sub: `${x.questions.length} savol` })),
    ],
  },
  {
    id: 'word-skills', kind: 'rule', emoji: '🔤', title: 'Word Skills', uz: 'So‘z ko‘nikmalari', color: '#B45309', soft: '#FFF6E5',
    desc: 'Ko‘plik, predloglar, collocation, phrasal verbs, so‘z yasash (suffiks va prefikslar) — A1 dan B2 gacha.',
    items: () => WORD_SKILLS.map((x) => ({ ...x, group: x.level, sub: `${x.questions.length} savol` })),
  },
  {
    id: 'speaking', kind: 'speaking', emoji: '🎤', title: 'Speaking', uz: 'Gapirish', color: '#DC2626', soft: '#FDECEC',
    desc: 'A1–B2: 12 ta topshiriq. Tayyorlanish va gapirish taymeri, nutq matnga aylanadi, iboralar va hajm tahlili, namuna javob.',
    items: () => SPEAKING_TASKS.map((x) => ({ ...x, group: x.level, sub: `${x.seconds} soniya gapirish` })),
  },
  {
    id: 'writing', kind: 'writing', emoji: '✉️', title: 'Writing', uz: 'Yozish', color: '#0F766E', soft: '#E6F7F5',
    desc: 'A1–B2: otkritka, xat, hikoya, sharh, insho, hisobot. So‘z hisoblagich, iboralar va xatolar tekshiruvi, namuna javob.',
    items: () => WRITING_TASKS.map((x) => ({ ...x, group: x.level, sub: `${x.min}–${x.max} so‘z` })),
  },
  {
    id: 'business', kind: 'listening', emoji: '💼', title: 'Business English', uz: 'Ish joyidagi ingliz tili', color: '#334155', soft: '#EEF2F6',
    desc: 'A1–B1: qabulxona, telefon, majlis, buyurtma, taqdimot va muzokara bo‘yicha tinglash mashqlari.',
    items: () => BUSINESS_EX.map((x) => ({ ...x, group: x.level, sub: x.skill })),
  },
]
const sectionKey = { listening: 'listening', tests: 'test', dictation: 'dictation', 'listen-speak': 'listenspeak', business: 'business', reading: 'reading', grammar: 'grammar', vocabulary: 'vocabulary', 'word-skills': 'wordskills', speaking: 'speaking', writing: 'writing' }

function useResults(user) {
  const [rows, setRows] = useState([])
  useEffect(() => { if (user) api.examResults('practice').then(setRows).catch(() => {}) }, [user?.id])
  return [rows, setRows]
}

// Brauzerdagi natijalar + serverdagi XP jurnali (ref: practice-<id>)
function useProgress(user) {
  const [prog, setProg] = useState(() => readProgress(user?.id))
  useEffect(() => {
    setProg(readProgress(user?.id))
    if (!user) return
    let on = true
    api.doneRefs('practice-').then((rows) => {
      if (!on) return
      for (const [id, pct] of Object.entries(bestFromRefs(rows, 'practice-'))) saveProgress(user.id, id, pct)
      setProg(readProgress(user.id))
    }).catch(() => {})
    return () => { on = false }
  }, [user?.id])
  return prog
}

export default function Practice() {
  const { section, id } = useParams()
  if (!section) return <Hub />
  const S = SECTIONS.find((s) => s.id === section)
  if (!S) return <Navigate to="/practice" replace />
  if (!id) return <SectionList S={S} />
  return <Exercise S={S} id={id} />
}

function Hub() {
  const { user } = useApp()
  const [rows] = useResults(user)
  const prog = useProgress(user)
  return (
    <div className="flex flex-col gap-6">
      <div className="gr-hero">
        <ParticleGlyph glyph="Aa" />
        <div>
        <h1>English Practice</h1>
        <p>O‘n ikki bo‘limda mashqlar, Beginner’dan C2 gacha. Har mashq javoblari va matni bilan.{!user && ' Natija va XP saqlanishi uchun hisobga kiring.'}</p>
        </div>
      </div>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
        {SECTIONS.map((S) => {
          const items = S.items(); const n = items.filter((x) => x.id in prog).length
          return (
            <Link key={S.id} to={'/practice/' + S.id} className="card p-6 flex flex-col gap-3 hover:border-ink transition">
              <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint(S.soft) }}>{S.emoji}</span>
              <div><h2 className="text-xl font-bold">{S.title}</h2><p className="text-sm font-semibold" style={{ color: tone(S.color) }}>{S.uz}</p></div>
              <p className="text-muted text-[15px] leading-relaxed flex-1">{S.desc}</p>
              <div className="flex items-center gap-3"><div className="flex-1"><Bar pct={(n / items.length) * 100} color={S.color} h={8} /></div><span className="text-sm text-muted">{n}/{items.length}</span></div>
            </Link>
          )
        })}
        <Link to="/spelling" className="card p-6 flex flex-col gap-3 hover:border-ink transition">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint('#E8F0FE') }}>🐝</span>
          <div><h2 className="text-xl font-bold">Spelling</h2><p className="text-sm font-semibold" style={{ color: tone('#1D4ED8') }}>So‘zni harflab yozish · 1–4-sinf</p></div>
          <p className="text-muted text-[15px] leading-relaxed flex-1">Har so‘z 3 qadamda: ko‘rib bos, ko‘chir, xotiradan yoz. Keyin test va 4 ta o‘yin.</p>
        </Link>
        <Link to="/practice/types" className="card p-6 flex flex-col gap-3 hover:border-ink transition">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint('#E0F2FE') }}>🎯</span>
          <div><h2 className="text-xl font-bold">Savol turi bo‘yicha</h2><p className="text-sm font-semibold" style={{ color: tone('#0369A1') }}>Reading · bitta tur</p></div>
          <p className="text-muted text-[15px] leading-relaxed flex-1">Faqat TRUE/FALSE/NOT GIVEN, faqat Matching headings yoki boshqa bitta turni ishlang — har savol o‘z matni bilan.</p>
        </Link>
        <Link to="/practice/mistakes" className="card p-6 flex flex-col gap-3 hover:border-ink transition">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint('#EDE9FE') }}>📒</span>
          <div><h2 className="text-xl font-bold">Xatolar daftari</h2><p className="text-sm font-semibold" style={{ color: tone('#6D28D9') }}>{mistakes.list().length ? mistakes.list().length + ' ta xato kutmoqda' : 'Hozircha bo‘sh'}</p></div>
          <p className="text-muted text-[15px] leading-relaxed flex-1">Hamma mashqdagi xato savol va so‘zlar bir joyda. Qayta ishlang — to‘g‘ri topilgani daftardan chiqadi.</p>
        </Link>
        <Link to="/practice/movies" className="card p-6 flex flex-col gap-3 hover:border-ink transition">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint('#FDE8E8') }}>🎬</span>
          <div><h2 className="text-xl font-bold">Movie Dictation</h2><p className="text-sm font-semibold" style={{ color: tone('#B91C1C') }}>Multfilmdan diktant</p></div>
          <p className="text-muted text-[15px] leading-relaxed flex-1">Shrek va Kung Fu Pandadan bitta gapni eshiting, harfma-harf yozing va aytib ko‘ring.</p>
        </Link>
        <Link to="/practice/stories" className="card p-6 flex flex-col gap-3 hover:border-ink transition">
          <span className="w-14 h-14 rounded-2xl grid place-items-center text-3xl" style={{ background: tint('#FFF4E0') }}>📚</span>
          <div><h2 className="text-xl font-bold">Stories</h2><p className="text-sm font-semibold" style={{ color: tone('#B45309') }}>Hikoyalar</p></div>
          <p className="text-muted text-[15px] leading-relaxed flex-1">A1 dan C2 gacha 12 ta iliq hikoya: audio, o‘zbekcha va ruscha tarjima, asosiy so‘zlar va test.</p>
        </Link>
      </div>
      {user && <History rows={rows} />}
    </div>
  )
}

function SectionList({ S }) {
  const { user } = useApp()
  const prog = useProgress(user)
  const items = useMemo(() => S.items(), [S])
  const groups = [...new Set(items.map((x) => x.group))]
  const [g, setG] = useState('all')
  const shown = g === 'all' ? items : items.filter((x) => x.group === g)
  return (
    <div className="flex flex-col gap-6">
      <Link to="/practice" className="btn-ghost h-10 self-start"><Icon name="back" />Barcha bo‘limlar</Link>
      <div className="rounded-[28px] p-7" style={{ background: tint(S.soft) }}>
        <p className="eyebrow">{S.uz}</p>
        <h1 className="text-4xl font-bold">{S.emoji} {S.title}</h1>
        <p className="text-ink/75 mt-2 max-w-2xl">{S.desc}</p>
      </div>
      {groups.length > 1 && (
        <div role="tablist" className="flex gap-1 p-1 bg-white border border-line rounded-2xl self-start flex-wrap">
          {['all', ...groups].map((k) => <button key={k} role="tab" aria-selected={g === k} onClick={() => setG(k)} className={`h-10 px-4 rounded-xl font-semibold ${g === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{k === 'all' ? 'Hammasi' : k}</button>)}
        </div>
      )}
      {(g === 'all' ? groups : [g]).map((grp) => (
        <section key={grp} className="flex flex-col gap-3">
          <h2 className="text-xl font-bold flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: LEVEL_COLOR[grp] || S.color }} />{grp}</h2>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]">
            {shown.filter((x) => x.group === grp).map((x) => (
              <Link key={x.id} to={`/practice/${S.id}/${x.id}`} className="card p-4 flex items-center gap-3 hover:border-ink transition">
                <span className="w-12 h-12 rounded-xl grid place-items-center text-2xl shrink-0" style={{ background: tint(S.soft) }}>{x.emoji}</span>
                <span className="flex-1 min-w-0"><span className="block font-bold leading-snug">{x.title}</span><span className="block text-sm text-muted">{x.sub}</span></span>
                {x.id in prog && <span className={`chip shrink-0 ${prog[x.id] >= 80 ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>{prog[x.id]}%</span>}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Exercise({ S, id }) {
  const { user, award } = useApp()
  const items = useMemo(() => S.items(), [S])
  const k = items.findIndex((x) => x.id === id)
  const x = items[k]
  const [result, setResult] = useState(null) // { pct, saved, error }
  const [role, setRole] = useState(null)
  useEffect(() => { setResult(null); setRole(null); window.scrollTo({ top: 0 }) }, [id])
  if (!x) return <Navigate to={'/practice/' + S.id} replace />
  const next = items[k + 1]

  async function done(score, max, details = {}) {
    const pct = max ? (score / max) * 100 : 0
    const first = saveProgress(user?.id, x.id, pct)
    setResult({ pct: Math.round(pct), status: user ? 'saving' : 'guest' })
    if (!user) return
    if (first && EARNS_XP(user.role) && pct > 0) award({ activity: 'lesson', accuracy: Math.round(pct) / 100, ref: 'practice-' + x.id, topic: S.title }).catch(() => {})
    const level = CEFR.has(x.level) ? x.level : CEFR.has(x.group) ? x.group : null
    try {
      await api.saveExamResult({ exam: 'practice', section: sectionKey[S.id], label: `${S.title} · ${x.title}${x.group && !x.title.includes(x.group) ? ' · ' + x.group : ''}`.slice(0, 200), score: Math.round(score), maxScore: max || null, level, details: { id: x.id, ...details } })
      setResult((r) => ({ ...r, status: 'saved' }))
    } catch (e) { setResult((r) => ({ ...r, status: 'error', error: e.message })) }
  }

  let body
  if (S.kind === 'listening') body = <ListeningPlayer key={x.id} ex={x} color={S.color} onDone={done} />
  else if (S.kind === 'test') body = <ListeningTest key={x.id} parts={x.parts} color={S.color} minutes={x.parts.length * 6} onDone={done} />
  else if (S.kind === 'dictation') body = <Dictation key={x.id} lines={x.lines} color={S.color} onDone={done} />
  else if (S.kind === 'reading') body = <ReadingPlayer key={x.id} x={x} color={S.color} onDone={done} />
  else if (S.kind === 'rule') body = <RulePlayer key={x.id} x={x} color={S.color} soft={S.soft} onDone={done} />
  else if (S.kind === 'vocab') body = x.words ? <PictureVocab key={x.id} x={x} color={S.color} soft={S.soft} onDone={done} /> : <RulePlayer key={x.id} x={x} color={S.color} soft={S.soft} onDone={done} />
  else if (S.kind === 'speaking') body = <SpeakingPlayer key={x.id} x={x} color={S.color} soft={S.soft} onDone={done} />
  else if (S.kind === 'writing') body = <WritingPlayer key={x.id} x={x} color={S.color} soft={S.soft} onDone={done} />
  else if (S.kind === 'shadow') {
    if (x.text) body = <Shadowing key={x.id} lines={articleLines(x.text)} color={S.color} onDone={done} />
    else if (!role) body = (
      <div className="card p-6 flex flex-col gap-4">
        <p className="font-semibold">Qaysi rolni o‘ynaysiz? Ikkinchi rol gaplarini diktor o‘qiydi, siz o‘zingiznikini aytasiz.</p>
        <div className="flex flex-wrap gap-2">{Object.entries(x.names).map(([w, n]) => <button key={w} className="btn-dark" onClick={() => setRole(w)}>{n}</button>)}<button className="btn-ghost" onClick={() => setRole('both')}>Ikkala rol</button></div>
      </div>
    )
    else body = <Shadowing key={x.id + role} names={x.names} color={S.color} onDone={done} lines={x.lines.map(([w, t]) => ({ text: t, who: w, mine: role === 'both' || role === w }))} />
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        <Link to={'/practice/' + S.id} className="btn-ghost h-10"><Icon name="back" />{S.title}</Link>
      </div>
      <div className="rounded-[28px] p-6 sm:p-7 flex items-center gap-4" style={{ background: tint(S.soft) }}>
        <span className="text-5xl">{x.emoji}</span>
        <div><p className="eyebrow">{S.title} · {x.group}</p><h1 className="text-3xl font-bold">{x.title}</h1>{x.sub && <p className="text-muted">{x.sub}</p>}</div>
      </div>
      {result && (
        <div role="status" className="card p-4 flex flex-wrap items-center gap-3">
          <strong className="font-display text-2xl">{result.pct}%</strong>
          <span className="text-[15px] flex-1 min-w-[200px]">
            {result.status === 'guest' && 'Natija shu brauzerda belgilandi. Serverga saqlash va XP uchun hisobga kiring.'}
            {result.status === 'saving' && 'Natija saqlanmoqda…'}
            {result.status === 'saved' && '✓ Natija saqlandi.'}
            {result.status === 'error' && <span className="text-red-800">Natija serverga saqlanmadi: {result.error}</span>}
          </span>
          {next && <Link to={`/practice/${S.id}/${next.id}`} className="btn-dark h-10">Keyingi: {next.title}<Icon name="arrow" /></Link>}
        </div>
      )}
      {body}
    </div>
  )
}
