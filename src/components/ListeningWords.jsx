import { useMemo, useState } from 'react'
import { Icon, shuffle } from './ui.jsx'
import { Tabs } from './ExamKit.jsx'
import { speak } from '../lib/voice.js'
import { COMMON_WORDS, MAP_WORDS, MAP_TIPS } from '../data/ieltsWords.js'

// IELTS Listening lug'ati: ko'p uchraydigan javoblar, xarita iboralari va imlo mashqi
const show = (w) => w.replace('|', ' / ')
const say = (w) => w.split('|')[0].replace(/ \/ /g, ', ')
const low = (s) => s.toLowerCase().trim().replace(/\s+/g, ' ')
const MODES = [['common', 'Ko‘p uchraydigan javoblar'], ['maps', 'Xarita va yo‘nalishlar'], ['spell', 'Imlo mashqi']]

function SpeakBtn({ text, size = 16 }) {
  return <button type="button" onClick={() => speak(text)} aria-label={'Tinglash: ' + text} className="w-10 h-10 shrink-0 rounded-full grid place-items-center bg-[#E6F6F3] text-teal hover:bg-teal hover:text-white transition"><Icon name="speaker" size={size} /></button>
}

export default function ListeningWords() {
  const [mode, setMode] = useState('common')
  const total = COMMON_WORDS.reduce((s, [, , w]) => s + w.length, 0), maps = MAP_WORDS.reduce((s, [, , w]) => s + w.length, 0)
  return (
    <section className="flex flex-col gap-5" aria-labelledby="lw-title">
      <div className="rounded-[28px] p-6 sm:p-8 bg-[#0F3D38] text-white">
        <p className="text-[#8FE3D2] font-semibold text-sm">IELTS Listening</p>
        <h2 id="lw-title" className="text-3xl sm:text-4xl font-bold mt-1">Listening Words</h2>
        <p className="text-white/80 mt-2 max-w-2xl">Imtihonda javob sifatida eng ko‘p yoziladigan {total} ta so‘z va xarita bo‘limi uchun {maps} ta ibora. Har birida transkripsiya, o‘zbekcha va ruscha tarjima, talaffuz bor. Listening’da imlo xatosi bo‘lsa, javob noto‘g‘ri hisoblanadi, shuning uchun so‘zlarni yozib ham mashq qiling.</p>
      </div>
      <Tabs tabs={MODES} value={mode} onChange={setMode} />
      {mode === 'common' && <WordList groups={COMMON_WORDS} />}
      {mode === 'maps' && <WordList groups={MAP_WORDS} maps />}
      {mode === 'spell' && <Spelling />}
    </section>
  )
}

function WordList({ groups, maps = false }) {
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('all')
  const s = low(q)
  const shown = groups
    .filter(([t]) => topic === 'all' || t === topic)
    .map(([t, uz, words]) => [t, uz, words.filter((w) => !s || w.slice(0, 4).some((x) => low(x).includes(s)))])
    .filter(([, , words]) => words.length)
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <label className="relative">
          <span className="sr-only">Qidirish</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="So‘z qidiring: inglizcha, o‘zbekcha yoki ruscha" className="w-full h-12 pl-4 pr-4 rounded-2xl border border-line bg-white text-[16px] focus:outline-none focus:border-teal focus:ring-4 focus:ring-teal/15" />
        </label>
        <div role="tablist" aria-label="Mavzular" className="flex gap-2 flex-wrap">
          {[['all', 'Hammasi'], ...groups.map(([t, uz]) => [t, uz])].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={topic === k} onClick={() => setTopic(k)} className={`h-10 px-4 rounded-xl font-semibold text-[14px] border ${topic === k ? 'bg-teal text-white border-teal' : 'bg-white text-muted border-line hover:text-ink'}`}>{l}</button>
          ))}
        </div>
      </div>
      {maps && (
        <ul className="card p-5 flex flex-col gap-2 text-[15px] bg-[#FFF8E6] border-[#F3E2B3]">
          {MAP_TIPS.map((t, i) => <li key={i} className="flex gap-2"><span aria-hidden="true">💡</span><span>{t}</span></li>)}
        </ul>
      )}
      {!shown.length && <p className="text-muted">Hech narsa topilmadi. Boshqa so‘z bilan qidirib ko‘ring.</p>}
      {shown.map(([t, uz, words]) => (
        <section key={t} className="flex flex-col gap-3">
          <h3 className="text-xl font-bold">{t} <span className="text-muted font-semibold text-base">· {uz} · {words.length}</span></h3>
          {maps
            ? <ul className="flex flex-col gap-2">{words.map((w) => <MapRow key={w[0]} w={w} />)}</ul>
            : <ul className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]">{words.map((w) => <WordRow key={w[0]} w={w} />)}</ul>}
        </section>
      ))}
    </div>
  )
}

function WordRow({ w: [en, ipa, uz, ru] }) {
  return (
    <li className="card p-3 flex items-start gap-3">
      <SpeakBtn text={say(en)} />
      <div className="min-w-0">
        <p className="font-bold text-[17px] leading-tight" lang="en">{show(en)}</p>
        <p className="text-teal text-[14px] mt-0.5">/{ipa}/</p>
        <p className="text-[15px] mt-1">{uz}</p>
        <p className="text-muted text-[14px]" lang="ru">{ru}</p>
      </div>
    </li>
  )
}

function MapRow({ w: [en, ipa, uz, ru, ex] }) {
  return (
    <li className="card p-4 grid gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-start">
      <div className="flex items-start gap-3 min-w-0">
        <SpeakBtn text={say(en)} />
        <div className="min-w-0">
          <p className="font-bold text-[17px] leading-tight" lang="en">{en}</p>
          <p className="text-teal text-[14px] mt-0.5">/{ipa}/</p>
          <p className="text-[15px] mt-1">{uz} <span className="text-muted" lang="ru">· {ru}</span></p>
        </div>
      </div>
      <p className="flex items-start gap-2 text-[15px] text-ink/80 sm:pt-1" lang="en">
        <button type="button" onClick={() => speak(ex)} aria-label="Misolni tinglash" className="shrink-0 w-8 h-8 rounded-full grid place-items-center text-teal hover:bg-[#E6F6F3]"><Icon name="speaker" size={14} /></button>
        <i>{ex}</i>
      </p>
    </li>
  )
}

const ALL = COMMON_WORDS.flatMap(([t, , w]) => w.map((x) => [...x, t]))
function Spelling() {
  const [topic, setTopic] = useState('all')
  const [seed, setSeed] = useState(0)
  const [ans, setAns] = useState({})
  const [checked, setChecked] = useState(false)
  const words = useMemo(() => shuffle(ALL.filter((w) => topic === 'all' || w[4] === topic)).slice(0, 10), [topic, seed])
  const ok = (i) => words[i][0].split('|').some((v) => low(v) === low(ans[i] || ''))
  const score = words.filter((_, i) => ok(i)).length
  const fresh = () => { setSeed((x) => x + 1); setAns({}); setChecked(false) }
  return (
    <div className="flex flex-col gap-4">
      <div className="card p-5 flex flex-wrap items-center gap-3">
        <p className="flex-1 min-w-[240px] text-[15px]">So‘zni tinglang va to‘g‘ri yozing. Har safar 10 ta so‘z. Javoblarni tekshirgach, transkripsiya va tarjima chiqadi.</p>
        <label className="flex items-center gap-2 text-[15px]">
          <span className="text-muted">Mavzu:</span>
          <select value={topic} onChange={(e) => { setTopic(e.target.value); setAns({}); setChecked(false) }} className="h-11 px-3 rounded-xl border border-line bg-white max-w-[230px]">
            <option value="all">Hammasi</option>
            {COMMON_WORDS.map(([t, uz]) => <option key={t} value={t}>{uz}</option>)}
          </select>
        </label>
      </div>
      <ol className="flex flex-col gap-2">
        {words.map((w, i) => (
          <li key={seed + '-' + i} className={`card p-3 flex flex-wrap items-center gap-3 ${checked ? (ok(i) ? 'border-green-600 bg-green-50/60' : 'border-red-400 bg-red-50/60') : ''}`}>
            <span className="w-7 text-muted font-bold text-right">{i + 1}</span>
            <SpeakBtn text={say(w[0])} />
            <input value={ans[i] || ''} onChange={(e) => { setAns((a) => ({ ...a, [i]: e.target.value })); setChecked(false) }} onKeyDown={(e) => e.key === 'Enter' && speak(say(w[0]))}
              aria-label={`${i + 1}-so‘zni yozing`} autoCapitalize="off" autoComplete="off" spellCheck="false" placeholder="Eshitganingizni yozing"
              className="flex-1 min-w-[160px] h-11 px-3 rounded-xl border border-line bg-white text-[16px] focus:outline-none focus:border-teal" />
            {checked && (
              <p className="basis-full text-[15px] pl-10 sm:pl-[86px]">
                {!ok(i) && <b className="text-red-700 mr-2" lang="en">{show(w[0])}</b>}
                <span className="text-teal mr-2">/{w[1]}/</span>{w[2]} <span className="text-muted" lang="ru">· {w[3]}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-dark" onClick={() => setChecked(true)}>Tekshirish</button>
        <button className="btn-ghost" onClick={fresh}>Yangi 10 ta so‘z</button>
        <p role="status" className="ml-auto font-bold text-lg text-teal">{checked && `10 tadan ${score} tasi to‘g‘ri`}</p>
      </div>
    </div>
  )
}
