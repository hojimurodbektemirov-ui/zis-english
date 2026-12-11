// CEFR C1 darslari. Andoza: Cambridge C1 Advanced, British Council LearnEnglish (C1 grammar), akademik yozuv kurslari.
import { L, M, G } from './helpers.js'

export const C1 = [
  L('c1-inversion', 'Inversion: ta’kidli so‘z tartibi', 'grammar', {
    intro: 'Inkor yoki cheklovchi ravish gap boshiga chiqsa, so‘z tartibi savoldagidek bo‘ladi. Rasmiy nutq va yozuvda kuchli ta’sir beradi.',
    points: [
      { h: 'Inkor ravishlar', t: 'Never, Rarely, Seldom, Hardly… when, No sooner… than, Not only… but also, Under no circumstances, Little.', ex: ['Never have I seen such a beautiful city.', 'No sooner had we arrived than it started to rain.', 'Not only is it cheap, but it is also healthy.'] },
      { h: 'Only…', t: 'Only after / Only when / Only then + inversion.', ex: ['Only when I moved abroad did I understand my parents.'] },
      { h: 'Shart gaplarda', t: 'If tushirib qoldiriladi: Had I known… · Should you need… · Were it not for…', ex: ['Had I known, I would have called.', 'Should you have any questions, please contact us.'] },
    ],
    tips: ['Inversion’ni har gapda emas, inshoda 1–2 marta ishlating — shunda tabiiy chiqadi.'],
    practice: [
      M('Never ___ such a delicious meal.', ['have I eaten', 'I have eaten', 'I ate', 'did I eaten']),
      M('No sooner ___ the house than the phone rang.', ['had she left', 'she had left', 'she left', 'did she left']),
      M('___ you need any help, just call me.', ['Should', 'Would', 'Had', 'Were']),
      M('Only later ___ how serious the problem was.', ['did they realise', 'they realised', 'they did realise', 'realised they']),
      G('___ I known about the delay, I would have taken a taxi.', 'had'),
      G('Not only ___ she speak French, but she also speaks Chinese.', 'does'),
    ],
  }),
  L('c1-cleft', 'Cleft sentences: urg‘u berish', 'grammar', {
    intro: 'Gapdagi bitta qismni ajratib ko‘rsatish uchun It is… that / What… is tuzilmalari.',
    points: [
      { h: 'It-cleft', t: 'It was + ta’kidlangan qism + that/who…', ex: ['It was my brother who broke the window. (boshqasi emas)', 'It is the cost that worries me most.'] },
      { h: 'Wh-cleft', t: 'What + gap + is/was…', ex: ['What I need is a holiday.', 'What surprised me was his honesty.'] },
      { h: 'All / The thing / The reason', t: 'All I want is… · The thing that annoys me is… · The reason why… is that…', ex: ['All we can do is wait.'] },
    ],
    practice: [
      M('___ I really want is some peace and quiet.', ['What', 'That', 'It', 'Which']),
      M('It was in 1991 ___ Uzbekistan became independent.', ['that', 'which', 'what', 'when it']),
      M('Transform: “The noise annoys me.” → “___ annoys me is the noise.”', ['What', 'It', 'That', 'Which']),
      G('All we ___ do now is wait for the results.', 'can'),
      G('It ___ (be) Maria who called you yesterday, not Anna.', 'was'),
    ],
  }),
  L('c1-passive', 'Murakkab passive va “it is said that”', 'grammar', {
    intro: 'Akademik va jurnalistik uslubda manbani aytmasdan fikr yetkazish.',
    points: [
      { h: 'Reporting passive', t: 'It is said / believed / thought / reported that… yoki Subject + is said to + V / to have V3.', ex: ['It is believed that the city was founded 2,700 years ago.', 'The city is believed to have been founded 2,700 years ago.', 'He is said to be the richest man in the region.'] },
      { h: 'have / get something done', t: 'Ishni birovga bajartirish.', ex: ['I had my car repaired.', 'She gets her hair cut every month.'] },
    ],
    practice: [
      M('The painting ___ to be worth millions.', ['is thought', 'thinks', 'is thinking', 'thought']),
      M('The ship is believed ___ in the storm last century.', ['to have sunk', 'to sink', 'sinking', 'to be sunk']),
      M('I need to ___ my eyes tested.', ['have', 'make', 'do', 'be']),
      G('It ___ reported that the minister will resign. (be — present)', 'is'),
      G('She is said ___ speak six languages.', 'to'),
    ],
  }),
  L('c1-participle', 'Participle clauses: ixcham jumlalar', 'grammar', {
    intro: 'Ikki gapni -ing yoki V3 orqali qisqartirish — ravon, “native-like” uslub.',
    points: [
      { h: 'Present participle (-ing)', t: 'Bir vaqtda yoki sabab: Feeling tired, I went to bed early.', ex: ['Walking along the beach, she found a ring.', 'Not knowing what to say, he left.'] },
      { h: 'Perfect participle', t: 'Having + V3 — oldinroq bo‘lgan ish.', ex: ['Having finished the report, she went home.'] },
      { h: 'Past participle (V3)', t: 'Passive ma’no: Built in 1890, the station is still in use.', ex: ['Written in simple English, the book is easy to read.'] },
    ],
    tips: ['“Dangling participle” xatosi: “Walking home, the rain started.” — yomg‘ir yurmaydi! Ega bir xil bo‘lishi kerak.'],
    practice: [
      M('___ the exam, she celebrated with friends.', ['Having passed', 'Passed', 'Being passed', 'Have passed']),
      M('___ in 1910, the bridge needs repairs.', ['Built', 'Building', 'Having built', 'To build']),
      M('___ what to do, I asked my teacher.', ['Not knowing', 'Knowing not', 'Not known', 'Don’t knowing']),
      M('Which sentence is correct?', ['Opening the door, I saw a strange man.', 'Opening the door, a strange man was there.', 'Opened the door, I saw a man.', 'Having open the door, I saw a man.']),
      G('___ (live) in Tashkent for years, he knows every street.', 'having lived'),
    ],
  }),
  L('c1-hedging', 'Hedging va akademik uslub', 'grammar', {
    intro: 'Band 8–9 inshoning siri: kategorik emas, ehtiyotkor va aniq fikr. “All people…” o‘rniga “Many people tend to…”.',
    points: [
      { h: 'Hedging vositalari', t: 'tend to, appear to, seem to, may / might / could, arguably, to some extent, it could be argued that, in most cases.', ex: ['Social media arguably has a greater impact on teenagers.', 'This may be partly due to economic factors.'] },
      { h: 'Kuchaytirish', t: 'undoubtedly, clearly, there is little doubt that, a growing body of evidence suggests…', ex: ['There is little doubt that climate change is accelerating.'] },
      { h: 'Shaxssiz uslub', t: '“I think” o‘rniga: It is widely accepted that… / This essay will argue that…', ex: [] },
    ],
    practice: [
      M('Most cautious (hedged) statement:', ['Young people tend to spend more time online.', 'All young people are addicted to phones.', 'Every teenager uses the Internet all day.', 'Phones destroy young people.']),
      M('It ___ be argued that tourism does more harm than good.', ['could', 'must', 'should', 'will']),
      M('Which is the most academic?', ['A growing body of evidence suggests…', 'Lots of people say…', 'Everybody knows…', 'I’m sure that…']),
      G('This ___ to be the main reason for the decline. (appear — 3rd person)', 'appears'),
      G('To some ___, I agree with this view.', 'extent'),
    ],
  }),
  L('c1-deduction', 'O‘tmish haqida taxmin: must have, can’t have', 'grammar', {
    intro: 'Dalil asosida o‘tmish haqida xulosa. C1 Listening va Speaking’da tez-tez kerak.',
    points: [
      { h: 'Ishonch darajasi', t: 'must have V3 (aniq shunday), might / may / could have V3 (ehtimol), can’t / couldn’t have V3 (bo‘lishi mumkin emas).', ex: ['The ground is wet. It must have rained.', 'She might have missed the bus.', 'He can’t have seen me — he was asleep.'] },
      { h: 'should have', t: 'O‘tmishdagi afsus yoki tanqid: You should have told me!', ex: ['I shouldn’t have eaten so much.'] },
    ],
    practice: [
      M('The lights are off. They ___ gone to bed.', ['must have', 'can’t have', 'should have', 'must']),
      M('She ___ stolen the money — she was with me all day.', ['can’t have', 'must have', 'might have', 'should have']),
      M('You ___ told me you were coming! I would have cooked.', ['should have', 'must have', 'can’t have', 'might']),
      G('I’m not sure where my keys are. I ___ have left them at school. (ehtimol)', ['might', 'may', 'could']),
    ],
  }),
  L('c1-academic', 'Lug‘at: akademik collocation va idiomalar', 'vocab', {
    intro: 'IELTS Band 8+ va C1 Advanced uchun “Lexical Resource” — kam uchraydigan, lekin tabiiy birikmalar.',
    vocab: [['pose a threat to', 'xavf tug‘dirmoq'], ['play a pivotal role in', 'hal qiluvchi rol o‘ynamoq'], ['draw a conclusion', 'xulosa chiqarmoq'], ['raise awareness of', 'xabardorlikni oshirmoq'], ['bridge the gap', 'tafovutni yo‘qotmoq'], ['a double-edged sword', 'ikki tig‘li qilich (ham foyda, ham zarar)'], ['take something for granted', 'oddiy hol deb qaramoq'], ['come to terms with', 'ko‘nikmoq, qabul qilmoq'], ['in the long run', 'uzoq muddatda'], ['a far cry from', 'mutlaqo boshqacha'], ['shed light on', 'oydinlik kiritmoq'], ['widen the gap', 'tafovutni kattalashtirmoq'], ['stem from', '…dan kelib chiqmoq'], ['a vicious circle', 'yopiq (yomon) doira']],
    tips: ['Idiomani faqat ma’nosi va uslubi aniq bo‘lsa ishlating. Akademik inshoda norasmiy idiomalar (“a piece of cake”) ballni tushiradi.'],
    practice: [
      M('Technology is ___: it connects us but also isolates us.', ['a double-edged sword', 'a piece of cake', 'a far cry', 'a vicious circle']),
      M('Pollution ___ a serious threat to public health.', ['poses', 'makes', 'does', 'gives']),
      M('Many problems ___ from a lack of education.', ['stem', 'come out', 'grow', 'raise']),
      G('The campaign aims to raise ___ of mental health issues.', 'awareness'),
      G('This research sheds ___ on the causes of the disease.', 'light'),
      M('Teachers play a ___ role in shaping young minds.', ['pivotal', 'heavy', 'big-sized', 'strong-made']),
    ],
  }),
  L('c1-paraphrase', 'Ko‘nikma: paraphrase va umumlashtirish', 'skill', {
    intro: 'IELTS Reading/Listening savollari matnni so‘zma-so‘z emas, boshqa so‘zlar bilan beradi. Writing kirish qismi ham paraphrase’dan boshlanadi.',
    points: [
      { h: '4 usul', t: '1) Sinonim: important → significant. 2) So‘z turkumi: grow (fe’l) → growth (ot). 3) Aktiv ↔ passiv. 4) Gap tuzilmasini o‘zgartirish.', ex: ['Many people believe that cities are becoming too crowded.', '→ It is widely believed that urban areas are increasingly overpopulated.'] },
      { h: 'Nimani o‘zgartirmaslik kerak', t: 'Atamalar, raqamlar va nomlar (e.g. “carbon dioxide”, “2025”) — ularni almashtirish ma’noni buzadi.', ex: [] },
    ],
    practice: [
      M('Best paraphrase: “The number of tourists increased dramatically.”', ['There was a sharp rise in the number of tourists.', 'Tourists were increased dramatic.', 'The tourists number is big.', 'Tourism stayed the same.']),
      M('Best paraphrase: “Children should learn to cook.”', ['Young people ought to acquire cooking skills.', 'Children must eat food.', 'Cooking is learned by children always.', 'Kids cook should.']),
      M('Which should you NOT change when paraphrasing?', ['A specific number like 2025', 'Common adjectives', 'Verb forms', 'Sentence structure']),
      G('Noun form: “The economy grew fast.” → “The economy experienced rapid ___.”', 'growth'),
    ],
  }),
]
