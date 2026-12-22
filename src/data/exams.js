// IELTS va CEFR bo'limlari kontenti (faqat login qilganlar uchun). Matnlar platforma uchun yozilgan, rasmiy test emas.

// ───────── IELTS ─────────
export const IELTS_FORMAT = [
  ['Listening', '≈30 daqiqa', '4 qism, 40 savol', 'Suhbat va monologlar. Javoblar eshitish davomida yoziladi.'],
  ['Reading', '60 daqiqa', '3 matn, 40 savol', 'True/False/Not Given, sarlavha tanlash, bo‘sh joyni to‘ldirish.'],
  ['Writing', '60 daqiqa', '2 topshiriq', 'Task 1 — grafik/jadval tavsifi (150+ so‘z), Task 2 — insho (250+ so‘z).'],
  ['Speaking', '11–14 daqiqa', '3 qism', 'Imtihonchi bilan yuzma-yuz suhbat: tanishuv, 2 daqiqalik nutq, muhokama.'],
]

export const READING = {
  title: 'Gardens in the Sky',
  paragraphs: [
    ['A', 'In many large cities, space is expensive and green areas are disappearing. In response, a growing number of residents have started to grow vegetables, herbs and flowers on the roofs of apartment blocks, offices and even car parks. These rooftop gardens were once seen as a hobby for a small group of enthusiasts, but today city councils in several countries offer financial support to building owners who create them.'],
    ['B', 'The benefits are not only aesthetic. Plants absorb heat from the sun, so a building with a garden on its roof stays noticeably cooler in summer. This reduces the need for air conditioning and therefore lowers electricity bills. In winter, the layer of soil acts as insulation and helps to keep warmth inside. Rooftop gardens also slow down rainwater, which means that drains in the streets below are less likely to overflow during heavy storms.'],
    ['C', 'There are social advantages too. Neighbours who previously never spoke to each other often meet while watering plants or harvesting tomatoes. Some schools use their roofs as outdoor classrooms where pupils learn about biology and healthy eating by growing their own food.'],
    ['D', 'However, creating a garden on a roof is not simple. Engineers must first check that the structure can support the additional weight of soil, water and people. Waterproof layers have to be installed to protect the building, and in windy locations plants need shelter. As a result, the initial cost can be high, and older buildings are often unsuitable.'],
    ['E', 'Despite these difficulties, many experts believe that rooftop gardens will become a normal part of city life. As one urban planner put it, “Every flat roof is a field that has not been planted yet.”'],
  ],
  questions: [
    { type: 'tfng', text: 'Rooftop gardens used to be popular with only a small number of people.', answer: 'TRUE', explain: 'A: “once seen as a hobby for a small group of enthusiasts”.' },
    { type: 'tfng', text: 'Every city council pays building owners to create rooftop gardens.', answer: 'FALSE', explain: 'A: faqat “several countries” — hammasi emas.' },
    { type: 'tfng', text: 'A rooftop garden can reduce the cost of cooling a building.', answer: 'TRUE', explain: 'B: “reduces the need for air conditioning… lowers electricity bills”.' },
    { type: 'tfng', text: 'Tomatoes are the most common vegetable grown on roofs.', answer: 'NOT GIVEN', explain: 'Tomatoes tilga olingan, lekin “eng ko‘p” degan ma’lumot yo‘q.' },
    { type: 'tfng', text: 'Rooftop gardens make flooding in the streets more likely.', answer: 'FALSE', explain: 'B: drains are “less likely to overflow”.' },
    { type: 'mcq', text: 'According to paragraph C, some schools use roof gardens to…', options: ['teach pupils about biology and food', 'sell vegetables to parents', 'save money on school lunches', 'train future engineers'], answer: 0, explain: 'C: “pupils learn about biology and healthy eating”.' },
    { type: 'mcq', text: 'What must engineers check before a roof garden is built?', options: ['which plants grow fastest', 'whether the roof can hold the extra weight', 'what the neighbours think', 'the price of vegetables'], answer: 1, explain: 'D: “check that the structure can support the additional weight”.' },
    { type: 'gap', text: 'In winter, the soil on the roof works as ________ (ONE WORD).', accept: ['insulation'], explain: 'B: “the layer of soil acts as insulation”.' },
  ],
}

// Tinglash: diktor yozuvi (bo'lmasa brauzer ovozi). 'M' — erkak, 'F' — ayol ovozi
export const LISTENING = {
  title: 'Section 1 · Joining a library',
  names: { M: 'Librarian', F: 'Laura' },
  script: [
    ['M', 'Good morning, City Library. How can I help you?'],
    ['F', 'Hi. I’d like to join the library, please.'],
    ['M', 'Of course. Can I have your surname?'],
    ['F', 'Yes, it’s Kimball. That’s K, I, M, B, A, L, L.'],
    ['M', 'Thank you. And what’s your address?'],
    ['F', 'Forty-two Riverside Road.'],
    ['M', 'What kind of membership would you like? Standard membership is free. Premium membership costs twelve pounds a year, and you can also borrow DVDs and use the study rooms.'],
    ['F', 'I’ll take premium, please. I need the study rooms for my exams.'],
    ['M', 'Great. We’re open from nine until eight on weekdays, but on Saturdays we close at five.'],
    ['F', 'And on Sundays?'],
    ['M', 'I’m afraid we’re closed on Sundays. Members can borrow up to eight books at a time, for three weeks.'],
  ],
  questions: [
    { type: 'gap', text: 'Surname: ________', accept: ['kimball'], explain: 'K-I-M-B-A-L-L.' },
    { type: 'gap', text: 'Address: ________ Riverside Road (number)', accept: ['42', 'forty-two', 'forty two'], explain: '“Forty-two Riverside Road”.' },
    { type: 'gap', text: 'Type of membership: ________', accept: ['premium'], explain: '“I’ll take premium”.' },
    { type: 'gap', text: 'Premium cost per year: £________', accept: ['12', 'twelve'], explain: '“twelve pounds a year”.' },
    { type: 'mcq', text: 'On Saturdays the library closes at…', options: ['5 pm', '8 pm', '9 pm', 'It is closed all day'], answer: 0, explain: '“on Saturdays we close at five”.' },
    { type: 'mcq', text: 'How many books can members borrow at one time?', options: ['three', 'five', 'eight', 'twelve'], answer: 2, explain: '“up to eight books at a time”.' },
  ],
}

export const WRITING_T1 = {
  prompt: 'The chart shows the number of visitors (in thousands) to three museums in one city in 2015, 2020 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
  years: ['2015', '2020', '2025'],
  series: [['Science Museum', '#4338CA', [120, 80, 150]], ['History Museum', '#0F766E', [90, 60, 110]], ['Art Gallery', '#F25C54', [60, 70, 95]]],
  minWords: 150,
}
export const WRITING_T2 = [
  'Some people believe that children should start learning a foreign language at primary school. To what extent do you agree or disagree?',
  'Many young people spend a lot of time on social media. Do the advantages of this outweigh the disadvantages?',
  'Some people think that university education should be free for everyone. Others believe students should pay. Discuss both views and give your own opinion.',
  'In many cities, traffic congestion is becoming a serious problem. What are the causes, and what solutions can you suggest?',
]

export const SPEAKING = {
  part1: [
    ['Home', ['Do you live in a house or a flat?', 'What is your favourite room in your home? Why?', 'Would you like to move to a different home in the future?']],
    ['Studies', ['What subject do you enjoy most at school?', 'Is there anything you would like to change about your school?', 'Do you prefer studying alone or with friends?']],
    ['Free time', ['What do you usually do at the weekend?', 'Do you think people have enough free time nowadays?', 'Did you have a hobby when you were a child?']],
  ],
  part2: { title: 'Describe a place in your country that you would like to visit.', points: ['where it is', 'how you know about it', 'what you would do there', 'and explain why you would like to visit it.'] },
  part3: ['Why do people like travelling to new places?', 'How has tourism changed in your country in recent years?', 'What are the disadvantages of tourism for local people?', 'Do you think people will travel more or less in the future? Why?'],
}

export const USEFUL = [
  ['Fikr bildirish', 'In my opinion, … · I strongly believe that … · From my perspective, …'],
  ['Qo‘shimcha fikr', 'Moreover, … · Furthermore, … · In addition, …'],
  ['Qarama-qarshilik', 'However, … · On the other hand, … · Although …, …'],
  ['Natija', 'As a result, … · Consequently, … · Therefore, …'],
  ['Misol', 'For example, … · For instance, … · such as …'],
  ['Xulosa', 'In conclusion, … · To sum up, … · Overall, …'],
  ['Task 1 trend', 'rose sharply · fell slightly · remained stable · peaked at · reached a low of'],
]

// Raw ball (40 dan) → band. Taxminiy jadval (rasmiy jadval testdan testga biroz farq qiladi)
const L_TABLE = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]]
const R_TABLE = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]]
export const rawToBand = (raw, skill) => (skill === 'listening' ? L_TABLE : R_TABLE).find(([min]) => raw >= min)[1]
// Teskari: shu bandga erishish uchun kamida nechta to'g'ri javob kerak (40 dan)
export const rawForBand = (band, skill) => { const t = skill === 'listening' ? L_TABLE : R_TABLE; const row = [...t].reverse().find(([, b]) => b >= band); return row ? row[0] : null }
// Umumiy band: o'rtacha, eng yaqin 0.5 ga (x.25 → x.5, x.75 → x+1)
export function overallBand(bands) {
  const avg = bands.reduce((a, b) => a + b, 0) / bands.length
  const whole = Math.floor(avg), frac = avg - whole
  return frac < 0.25 ? whole : frac < 0.75 ? whole + 0.5 : whole + 1
}
// Maqsad overall uchun kerakli bandlar: ma'lum ko'nikmalar qo'yilgan, qolganlari teng taqsimlanadi.
// known — { listening?: band, ... }; natija — { skill: kerakli eng kichik band } (0.5 qadam), yetib bo'lmasa null
export function bandsNeeded(target, known = {}) {
  const skills = ['listening', 'reading', 'writing', 'speaking']
  const free = skills.filter((s) => known[s] == null)
  if (!free.length) return overallBand(skills.map((s) => known[s])) >= target ? {} : null
  for (let b = 1; b <= 9; b += 0.5) {
    const bands = skills.map((s) => (known[s] != null ? known[s] : b))
    if (overallBand(bands) >= target) return Object.fromEntries(free.map((s) => [s, b]))
  }
  return null
}

// ───────── CEFR ─────────
export const CEFR_LEVELS = [
  { id: 'A1', name: 'Beginner', color: '#18794E', desc: 'Oddiy tanish iboralarni tushunadi va ishlatadi, o‘zi haqida qisqa ma’lumot bera oladi.',
    can: ['O‘zini va oilasini tanishtira oladi', 'Raqamlar, narx, vaqtni tushunadi', 'Oddiy savollarga qisqa javob beradi'],
    grammar: ['to be, have got', 'Present Simple', 'there is / there are', 'can / can’t', 'a / an, plurals'] },
  { id: 'A2', name: 'Elementary', color: '#2F7BF6', desc: 'Kundalik mavzularda (xarid, oila, ish, maktab) oddiy muloqot qila oladi.',
    can: ['O‘tgan voqeani oddiy gaplar bilan aytib beradi', 'Do‘kon, kafe, transportda muloqot qiladi', 'Qisqa xat va xabar yozadi'],
    grammar: ['Past Simple', 'Present Continuous', 'going to', 'Comparatives / superlatives', 'much / many, some / any'] },
  { id: 'B1', name: 'Intermediate', color: '#8B5CF6', desc: 'Tanish mavzulardagi aniq nutqning asosiy fikrini tushunadi, sayohatda erkin muloqot qiladi.',
    can: ['Tajriba, orzu va rejalari haqida gapiradi', 'Fikrini qisqa asoslab beradi', 'Bog‘langan matn (xat, hikoya) yozadi'],
    grammar: ['Present Perfect', 'Past Continuous', '1- va 2-tur shart gaplar', 'Passive (asosiy)', 'Modal verbs'] },
  { id: 'B2', name: 'Upper-intermediate', color: '#E0A800', desc: 'Murakkab matnlarning asosiy g‘oyasini tushunadi, ona tili egasi bilan bemalol suhbatlasha oladi.',
    can: ['Bahsli mavzuda turli fikrlarni taqqoslaydi', 'Batafsil, aniq insho yozadi', 'Film, maqola mazmunini tahlil qiladi'],
    grammar: ['Past Perfect', '3-tur va aralash shart gaplar', 'Reported speech', 'Gerund / infinitive', 'Relative clauses'] },
  { id: 'C1', name: 'Advanced', color: '#F25C54', desc: 'Uzun, murakkab matnlarni va yashirin ma’noni tushunadi, akademik va kasbiy maqsadda erkin foydalanadi.',
    can: ['So‘zlarni qidirmasdan ravon gapiradi', 'Akademik uslubda tuzilgan matn yozadi', 'Ma’ruza va muzokaralarda ishtirok etadi'],
    grammar: ['Inversion', 'Cleft sentences', 'Advanced passive', 'Participle clauses', 'Hedging (it could be argued…)'] },
  { id: 'C2', name: 'Proficiency', color: '#0B1020', desc: 'Eshitgan va o‘qiganining deyarli hammasini tushunadi, juda nozik ma’no farqlarini ifodalaydi.',
    can: ['Har qanday mavzuda aniq va nozik ifoda', 'Murakkab manbalarni umumlashtiradi', 'Idioma va uslubni erkin qo‘llaydi'],
    grammar: ['Barcha tuzilmalarni erkin qo‘llash', 'Idiomatik iboralar', 'Uslub va registr nozikliklari'] },
]

const P = (level, prompt, options) => ({ level, prompt, options, answer: options[0] }) // to'g'ri javob — birinchi; ekranda aralashtiriladi
export const PLACEMENT = [
  P('A1', 'My sister ___ twelve years old.', ['is', 'am', 'are', 'be']),
  P('A1', 'There ___ two books on the table.', ['are', 'is', 'be', 'am']),
  P('A1', '___ you speak English?', ['Do', 'Does', 'Are', 'Is']),
  P('A1', 'She ___ a cat and a dog.', ['has', 'have', 'is', 'haves']),
  P('A2', 'Yesterday we ___ to the cinema.', ['went', 'go', 'gone', 'going']),
  P('A2', 'He is ___ than his brother.', ['taller', 'tall', 'tallest', 'more tall']),
  P('A2', 'How ___ money do you have?', ['much', 'many', 'lot', 'few']),
  P('A2', 'We ___ visit our grandparents next weekend.', ['are going to', 'going', 'goes to', 'will to']),
  P('B1', 'I ___ to Samarkand three times.', ['have been', 'was', 'went', 'am']),
  P('B1', 'If it rains tomorrow, we ___ at home.', ['will stay', 'would stay', 'stayed', 'stay will']),
  P('B1', 'The letter ___ yesterday.', ['was sent', 'sent', 'is sent', 'has sent']),
  P('B1', 'I was reading when the phone ___.', ['rang', 'was ringing', 'rings', 'has rung']),
  P('B2', 'If I ___ more time, I would learn Japanese.', ['had', 'have', 'will have', 'would have']),
  P('B2', 'By the time we arrived, the film ___.', ['had already started', 'already started', 'has already started', 'was already start']),
  P('B2', 'He denied ___ the window.', ['breaking', 'to break', 'break', 'broke']),
  P('B2', 'I’m not used to ___ up so early.', ['getting', 'get', 'got', 'have got']),
  P('C1', 'Had I known about the problem, I ___ you.', ['would have helped', 'would help', 'helped', 'had helped']),
  P('C1', 'Not only ___ late, but he also forgot his notes.', ['did he arrive', 'he arrived', 'arrived he', 'he did arrive']),
  P('C1', 'The plan was rejected on the ___ that it was too expensive.', ['grounds', 'reasons', 'causes', 'basis']),
  P('C1', 'She is widely ___ as the best surgeon in the country.', ['regarded', 'considered to', 'thought', 'seen like']),
  P('C2', 'Little ___ that his life was about to change.', ['did he know', 'he knew', 'knew he', 'he did know']),
  P('C2', 'The speech was so ___ that nobody could follow it.', ['convoluted', 'concise', 'lucid', 'coherent']),
  P('C2', 'It is high time the government ___ action.', ['took', 'takes', 'will take', 'has taken']),
  P('C2', 'Her argument doesn’t hold ___.', ['water', 'air', 'ground', 'weight']),
]
// 24 savoldan to'g'ri javoblar soni → taxminiy daraja
export const placementLevel = (n) => (n <= 5 ? 'A1' : n <= 9 ? 'A2' : n <= 13 ? 'B1' : n <= 17 ? 'B2' : n <= 21 ? 'C1' : 'C2')

// O'zbekiston Multilevel (CEFR) imtihoni: 75 ballik shkala — taxminiy, rasmiy manbada tekshiring
export const MULTILEVEL = [['0–37', 'Sertifikat berilmaydi (B1 dan past)'], ['38–50', 'B1'], ['51–64', 'B2'], ['65–75', 'C1']]
