// "Raqam tanla": matn yoki fayldan savollar. Qoida: har bir abzas (bo'sh bo'lmagan qator) — bitta savol.
const NUMBERING = /^\s*\d{1,3}\s*(?:-?\s*savol\s*[.):]?|[.)])\s+/i
const OPTION = /^[A-Ha-hА-Га-г]\)\s*\S/
const ANSWER = /(?:^|\s)(?:javobi?|answer|жавоби?|ответ)\s*:\s*/i

export const MAX_QUESTIONS = 100

// "A) …" variantlari va "Javob: …" qatori yangi savol emas — tepadagi savolga qo'shiladi
export function parseQuestions(text) {
  const out = []
  for (const raw of String(text || '').split(/\r\n|\r|\n/)) {
    const line = raw.replace(/\s+/g, ' ').trim()
    if (!line) continue
    const last = out[out.length - 1]
    if (last && OPTION.test(line)) { last.q += '\n' + line; continue }
    const m = line.match(ANSWER)
    const q = (m ? line.slice(0, m.index) : line).replace(NUMBERING, '').trim()
    const a = m ? line.slice(m.index + m[0].length).trim() : ''
    if (q) out.push({ q, a })
    else if (last && a) last.a = a
  }
  return out
}

// Ball alohida saqlanmaydi: jamoa topgan savollar (card.won = team.id) sanaladi, shuning uchun hisob adashmaydi
export const scoreOf = (cards, id) => cards.reduce((s, c) => s + (c.won === id ? c.pts || 1 : 0), 0)
export function resultText(cards, teams) {
  const s = teams.map((t) => ({ name: t.name.trim() || 'Nomsiz jamoa', n: scoreOf(cards, t.id) }))
  const top = Math.max(0, ...s.map((x) => x.n))
  if (!top) return ''
  const win = s.filter((x) => x.n === top).map((x) => x.name)
  return win.length > 1 ? `Durang: ${win.join(', ')} — ${top} balldan` : `G‘olib: ${win[0]} — ${top} ball`
}

// Savollarni raqamlarga tarqatadi; taxminan har yettinchisi — sirli konvert (2 ball)
export function deal(list, shuffle) {
  const lucky = new Set(shuffle(list.map((_, i) => i)).slice(0, Math.round(list.length / 7)))
  return shuffle(list).map(({ q, a }, i) => ({ q, a, done: false, x2: lucky.has(i) }))
}

export async function readQuestionFile(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error('Fayl 10 MB dan katta. Faqat savollar bor faylni yuklang.')
  const buf = await file.arrayBuffer()
  if (/\.docx$/i.test(file.name)) return docxText(buf)
  if (/\.txt$/i.test(file.name)) return plainText(buf)
  throw new Error('Faqat .docx yoki .txt fayl o‘qiladi. Word’da “Saqlash turi: .docx” qilib saqlang yoki matnni nusxalab qo‘ying.')
}

function plainText(buf) {
  const b = new Uint8Array(buf)
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf) } catch (e) { return new TextDecoder('windows-1251').decode(buf) }
}

// .docx — zip arxiv; undan faqat word/document.xml kerak, shuning uchun kutubxona qo'shilmagan
export async function docxText(buf) {
  const bad = () => new Error('Bu Word faylini o‘qib bo‘lmadi. Uni qayta .docx qilib saqlang yoki matnni nusxalab qo‘ying.')
  let xml
  try {
    const v = new DataView(buf)
    let end = buf.byteLength - 22
    while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--
    let p = v.getUint32(end + 16, true)
    for (let n = v.getUint16(end + 10, true); n > 0 && !xml; n--) {
      const nameLen = v.getUint16(p + 28, true)
      if (new TextDecoder().decode(new Uint8Array(buf, p + 46, nameLen)) === 'word/document.xml') {
        const at = v.getUint32(p + 42, true)
        const from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true)
        let stream = new Blob([new Uint8Array(buf, from, v.getUint32(p + 20, true))]).stream()
        if (v.getUint16(p + 10, true) === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'))
        xml = await new Response(stream).text()
      }
      p += 46 + nameLen + v.getUint16(p + 30, true) + v.getUint16(p + 32, true)
    }
  } catch (e) { throw bad() }
  if (!xml) throw bad()
  let out = ''
  const body = xml.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, '')
  for (const m of body.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>|(<\/w:p>)/g)) out += m[2] ? '\n' : m[1] ?? ' '
  return out
    .replace(/&#(x?)([\da-f]+);/gi, (_, x, d) => String.fromCodePoint(parseInt(d, x ? 16 : 10)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
}

export const SAMPLE = `What has keys but cannot open a door? Javob: A piano
Which English word has three pairs of double letters in a row? Javob: Bookkeeper (oo, kk, ee)
Which months have 28 days? Javob: All of them
What is the plural of “mouse” when we talk about the animal? Javob: Mice
Which planet do people call the Red Planet? Javob: Mars
Which city is the capital of Australia?
A) Sydney
B) Melbourne
C) Canberra
D) Perth
Javob: C) Canberra
What gets wetter the more it dries? Javob: A towel
Which scientist from Khwarazm gave his name to the word “algorithm”? Javob: Al-Khwarizmi
Which word becomes shorter when you add two letters to it? Javob: Short → shorter
Which ruler of Samarkand built a famous observatory in the 15th century? Javob: Ulugh Beg
Who wrote “Romeo and Juliet”? Javob: William Shakespeare
Which is the largest ocean on Earth? Javob: The Pacific Ocean
What is the opposite of “ancient”? Javob: Modern
Which animal’s name is also a verb that means “to tolerate”? Javob: A bear
How many minutes are there in two and a half hours? Javob: 150
What is full of holes but still holds water? Javob: A sponge
Which spelling is correct: “recieve” or “receive”? Javob: Receive
Which gas do plants take in from the air to make food? Javob: Carbon dioxide
What comes once in a minute, twice in a moment, but never in a thousand years? Javob: The letter M
I speak without a mouth and answer when you shout in the mountains. What am I? Javob: An echo`
