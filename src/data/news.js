// Yangiliklar (sarlavhadagi qo'ng'iroqcha). Saytga yangi narsa qo'shilganda shu ro'yxatga bitta yozuv qo'shing:
// id — takrorlanmas va keyin o'zgarmaydi ("o'qildi" belgisi shu id bo'yicha saqlanadi), to — bosilganda ochiladigan sahifa.
// Practice mashqlariga bu yerda yozuv kerak emas: mashqning o'ziga `added: 'YYYY-MM-DD'` qo'yilsa, o'zi chiqadi (lib/news.js).
export const NEWS = [
  {
    id: 'ielts-lab-plus', date: '2026-12-26', emoji: '🧪', to: '/ielts',
    title: { en: 'IELTS Lab: daily plan, shadowing, essay compare', ru: 'IELTS: план на день, shadowing, сравнение эссе', uz: 'IELTS: kunlik reja, shadowing, insho taqqoslash' },
    text: { en: 'A daily plan from your exam date, shadowing with speed control, a reading marker and an improved version of your essay.', ru: 'План на день по дате экзамена, shadowing со скоростью, маркер для Reading и улучшенная версия эссе.', uz: 'Imtihon sanasiga qarab kunlik reja, tezlikli shadowing, Reading uchun marker va inshoning yaxshilangan varianti.' },
  },
  {
    id: 'why-wrong', date: '2026-12-25', emoji: '💡', to: '/practice/types',
    title: { en: 'Why was it wrong?', ru: 'Почему неверно?', uz: 'Nega xato?' },
    text: { en: 'Every wrong answer now shows the trap, the line in the text and a tip.', ru: 'Каждый неверный ответ теперь показывает ловушку, строку в тексте и совет.', uz: 'Har xato javob ostida endi tuzoq, matndagi jumla va maslahat chiqadi.' },
  },
  {
    id: 'question-types', date: '2026-12-25', emoji: '🎯', to: '/practice/types',
    title: { en: 'Practice by question type', ru: 'Практика по типу вопроса', uz: 'Savol turi bo‘yicha mashq' },
    text: { en: 'Only TRUE/FALSE/NOT GIVEN, only headings — one type at a time.', ru: 'Только TRUE/FALSE/NOT GIVEN или только заголовки — по одному типу.', uz: 'Faqat TRUE/FALSE/NOT GIVEN yoki faqat sarlavhalar — bitta tur.' },
  },
  {
    id: 'mistakes', date: '2026-12-25', emoji: '📒', to: '/practice/mistakes',
    title: { en: 'Mistake log', ru: 'Тетрадь ошибок', uz: 'Xatolar daftari' },
    text: { en: 'All your mistakes in one place. Practise them again.', ru: 'Все ваши ошибки в одном месте. Повторите их.', uz: 'Barcha xatolaringiz bir joyda. Ularni qayta ishlang.' },
  },
  {
    id: 'movie-dictation', date: '2026-12-25', emoji: '🎬', to: '/practice/movies',
    title: { en: 'Movie Dictation', ru: 'Диктант по мультфильмам', uz: 'Multfilmdan diktant' },
    text: { en: 'Hear a line from Shrek or Kung Fu Panda and type it.', ru: 'Послушайте фразу из «Шрека» или «Кунг-фу панды» и напишите её.', uz: 'Shrek yoki Kung Fu Pandadan gapni eshiting va yozing.' },
  },
  {
    id: 'speaking-guides', date: '2026-12-22', emoji: '🗣️', to: '/ielts',
    title: { en: 'Speaking guides', ru: 'Гид по Speaking', uz: 'Speaking qo‘llanmalari' },
    text: { en: 'How to build an answer: IELTS and CEFR Multilevel.', ru: 'Как строить ответ: IELTS и CEFR Multilevel.', uz: 'Javobni qanday qurish kerak: IELTS va CEFR Multilevel.' },
  },
  {
    id: 'spelling', date: '2026-12-22', emoji: '🔤', to: '/spelling',
    title: { en: 'Spelling for grades 1 to 4', ru: 'Spelling для 1–4 классов', uz: '1–4-sinflar uchun Spelling' },
    text: { en: 'Listen, spell the word and take a test.', ru: 'Слушайте, пишите слово по буквам и проходите тест.', uz: 'So‘zni tinglang, harflab yozing va test ishlang.' },
  },
  {
    id: 'stories', date: '2026-12-20', emoji: '📚', to: '/practice/stories',
    title: { en: 'Stories from A1 to C2', ru: 'Истории от A1 до C2', uz: 'A1 dan C2 gacha hikoyalar' },
    text: { en: 'Choose your level and read.', ru: 'Выберите свой уровень и читайте.', uz: 'Darajangizni tanlang va o‘qing.' },
  },
  {
    id: 'vocab-tests', date: '2026-12-20', emoji: '🧠', to: '/vocab',
    title: { en: 'Vocab Tests', ru: 'Vocab Tests', uz: 'Vocab Tests' },
    text: { en: 'Upper-Intermediate vocabulary tests.', ru: 'Тесты по лексике уровня Upper-Intermediate.', uz: 'Upper-Intermediate darajadagi lug‘at testlari.' },
  },
]
