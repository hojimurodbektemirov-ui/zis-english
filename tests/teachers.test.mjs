import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTeacherList, MAX_TEACHERS } from '../src/lib/teachers.js'

test('ustozlar ro‘yxati: jadvaldan nusxa (tab), sarlavha tashlanadi, ism ko‘p so‘zli', () => {
  const r = parseTeacherList('Ustoz\tLogin\tParol\nKarimova Dilnoza\tkarimova.dilnoza\tolma123\nRa\'no ustoz\trano.ustoz\tgul4567\n\n')
  assert.deepEqual(r.errors, [])
  assert.deepEqual(r.rows, [
    { fullName: 'Karimova Dilnoza', login: 'karimova.dilnoza', password: 'olma123' },
    { fullName: 'Ra\'no ustoz', login: 'rano.ustoz', password: 'gul4567' },
  ])
})

test('ustozlar ro‘yxati: | va bo‘shliq bilan, login kichik harfga', () => {
  const r = parseTeacherList('| Aliyev Vali | Aliyev.Vali | nok841 |')
  assert.deepEqual(r.rows, [{ fullName: 'Aliyev Vali', login: 'aliyev.vali', password: 'nok841' }])
})

test('ustozlar ro‘yxati: xatolar qator raqami bilan', () => {
  const r = parseTeacherList('Aliyev Vali\nBek bek@x olma123\nBek bek12 abc\nA a.one olma123\nB a.one olma456')
  assert.equal(r.rows.length, 1)
  assert.deepEqual(r.errors.map((e) => e.line), [1, 2, 3, 5])
})

test('ustozlar ro‘yxati: chegaradan ortig‘i qo‘shilmaydi', () => {
  const text = Array.from({ length: MAX_TEACHERS + 2 }, (_, i) => `Ustoz Nomi${i} login${i} parol${i}x`).join('\n')
  const r = parseTeacherList(text)
  assert.equal(r.rows.length, MAX_TEACHERS)
  assert.equal(r.errors.length, 1)
})
