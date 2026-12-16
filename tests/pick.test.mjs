import test from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { parseQuestions, docxText, readQuestionFile, deal, scoreOf, leaders, SAMPLE } from '../src/lib/pick.js'

test('har abzas bitta savol; bo‘sh qatorlar va raqamlash hisobga olinmaydi', () => {
  const r = parseQuestions('1. Birinchi savol?\r\n\r\n2) Ikkinchi savol?\n   \n3-savol: Uchinchi?\nTo‘rtinchi?\n3.5 km necha metr?')
  assert.deepEqual(r.map((x) => x.q), ['Birinchi savol?', 'Ikkinchi savol?', 'Uchinchi?', 'To‘rtinchi?', '3.5 km necha metr?'])
})
test('variantlar va javob tepadagi savolga qo‘shiladi', () => {
  assert.deepEqual(parseQuestions('Poytaxt?\nA) Buxoro\nB) Toshkent\nJavob: B\nKim? Javobi: Navoiy\nA. Navoiy qachon tug‘ilgan?'),
    [{ q: 'Poytaxt?\nA) Buxoro\nB) Toshkent', a: 'B' }, { q: 'Kim?', a: 'Navoiy' }, { q: 'A. Navoiy qachon tug‘ilgan?', a: '' }])
  assert.deepEqual(parseQuestions('Javob: yolg‘iz'), [])
})
test('namuna — 20 ta savol, hammasining javobi bor', () => {
  const s = parseQuestions(SAMPLE)
  assert.equal(s.length, 20)
  assert.ok(s.every((x) => x.q && x.a))
})

test('g‘olib va durang topilgan savollardan hisoblanadi', () => {
  const teams = [{ id: 1, name: 'Burgut' }, { id: 2, name: 'Lochin' }]
  const top = (cards, ts = teams) => { const r = leaders(cards, ts); return [r.top, ...r.teams.map((x) => x.name)] }
  assert.deepEqual(top([{ won: 1 }, { won: 1 }, { won: 2 }, {}]), [2, 'Burgut'])
  assert.deepEqual(top([{ won: 1 }, { won: 2 }, { won: null }]), [1, 'Burgut', 'Lochin'])
  assert.deepEqual(top([{ won: 9 }, {}]), [0])
  assert.deepEqual(top([{}], []), [0])
})

test('tarqatish: hech bir savol yo‘qolmaydi, 20 tadan 3 tasi sirli', () => {
  const list = parseQuestions(SAMPLE)
  const cards = deal(list, (a) => [...a].reverse())
  assert.deepEqual(cards.map((c) => c.q).sort(), list.map((c) => c.q).sort())
  assert.equal(cards.filter((c) => c.x2).length, 3)
  assert.equal(deal(list.slice(0, 2), (a) => a).filter((c) => c.x2).length, 0)
  assert.equal(scoreOf([{ won: 1, pts: 2 }, { won: 1 }, { won: 2, pts: 2 }, { won: null, pts: 2 }], 1), 3)
})

function zip(files) {
  const local = [], central = []; let at = 0
  for (const [name, text] of files) {
    const n = Buffer.from(name), raw = Buffer.from(text), d = deflateRawSync(raw)
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26)
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42)
    local.push(h, n, d); central.push(c, n); at += 30 + n.length + d.length
  }
  const cd = Buffer.concat(central), e = Buffer.alloc(22)
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16)
  return new Uint8Array(Buffer.concat([...local, cd, e])).buffer
}
test('Word fayl: 5 abzas — 5 savol', async () => {
  const ps = ['One &amp; two?', 'Second?', '', 'Third?', 'Fourth?', 'Fifth?'].map((t) => `<w:p w:rsidR="1"><w:pPr><w:tabs><w:tab w:val="left"/></w:tabs></w:pPr><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`).join('') + '<w:p w:rsidR="2"/>'
  const text = await docxText(zip([['[Content_Types].xml', '<a/>'], ['word/document.xml', `<w:document><w:body>${ps}</w:body></w:document>`]]))
  assert.deepEqual(parseQuestions(text).map((x) => x.q), ['One & two?', 'Second?', 'Third?', 'Fourth?', 'Fifth?'])
})
test('buzilgan yoki mos kelmagan fayl tushunarli xato beradi', async () => {
  await assert.rejects(docxText(new Uint8Array(50).buffer), /broken/)
  await assert.rejects(docxText(new ArrayBuffer(0)), /broken/)
  await assert.rejects(readQuestionFile(new File(['x'], 'a.pdf')), /type/)
})
